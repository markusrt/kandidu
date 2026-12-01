#!/usr/bin/env bash
# Builds LibreOffice as WebAssembly (headless, Writer only, pthreads) for
# Kandidu's in-browser DOCX→PDF engine (ADR 012), following LibreOffice's
# static/README.wasm.md ("Building headless LibreOffice as WASM for use in
# another product"). The only change to LibreOffice is fonts-only-kandidu.patch (see 1b).
#
# Host requirements: bash, git, docker, xz, sha256sum, split. About 4 hours
# on 4 cores, 16 GB RAM and 30 GB of disk for a cold build.
#
# Usage: build.sh [WORK_DIR]   (default: ./work next to this script)
# Output: WORK_DIR/out/lo/       soffice.js, soffice.wasm, soffice.data,
#                                soffice.data.js.metadata
#         WORK_DIR/out/lo-xz/    the same files xz-compressed and split into
#                                parts below GitHub's 100 MB limit, plus
#                                SHA256SUMS
#
# This script is MIT licensed (Kandidu). The binaries it produces are
# LibreOffice, MPL-2.0, with third-party components under their own licenses.
set -euo pipefail

LO_TAG=libreoffice-26.8.3.1
LO_COMMIT=861effc5289d539f15c4c18d1ba8579ffd78728b
LO_GIT=https://git.libreoffice.org/core
IMAGE=kandidu-lo-wasm-build:emsdk-4.0.10
PART_SIZE=95M
JOBS=${JOBS:-$(nproc)}

here=$(cd "$(dirname "$0")" && pwd)
work=$(mkdir -p "${1:-$here/work}" && cd "${1:-$here/work}" && pwd)
src=$work/core
build=$work/build
tarballs=$work/tarballs
out=$work/out
mkdir -p "$build" "$tarballs" "$out"

start=$(date +%s)

# 1. Sources, pinned by tag and verified by commit.
if [ ! -d "$src/.git" ]; then
  git clone --depth 1 --branch "$LO_TAG" "$LO_GIT" "$src"
fi
actual=$(git -C "$src" rev-parse HEAD)
if [ "$actual" != "$LO_COMMIT" ]; then
  echo "LibreOffice source is $actual, expected $LO_COMMIT" >&2
  exit 1
fi

# 1b. The only change to LibreOffice: fonts-only-kandidu.patch filters the
#     font files that go into soffice.data (static/CustomTarget_emscripten_fs_image.mk).
#     It keeps Liberation Sans/Serif/Mono, Carlito, Caladea, DejaVu Sans/Serif/
#     Sans Mono and OpenSymbol and drops the rest of the standard font set
#     (Noto, Hebrew, Arabic, Libertine, DejaVu Condensed/ExtraLight/Math, ...).
#     The normal installation set and the compiled code are unchanged.
patch_file=$here/fonts-only-kandidu.patch
if git -C "$src" apply --reverse --check "$patch_file" 2>/dev/null; then
  echo "fonts-only-kandidu.patch already applied"
else
  git -C "$src" apply "$patch_file"
fi

# 2. Build environment (Dockerfile next to this script, pinned by digest).
docker build -t "$IMAGE" "$here"

# 3. Configure and build inside the container, srcdir != builddir.
# autogen.sh reads autogen.input only when called without arguments. Do not
# use --disable-dependency-tracking: in this static build gbuild then never
# writes the transitive library list for the final soffice.js link. The file
# is replaced only when it changes, since LibreOffice's Makefile re-runs
# configure whenever autogen.input is newer than config_host.mk.
cat > "$build/autogen.input.new" <<EOF
--with-parallelism=$JOBS
--host=wasm32-local-emscripten
--disable-gui
--with-wasm-module=writer
--with-package-format=emscripten
--disable-debug
--disable-crashdump
--without-docrepair-fonts
--with-external-tar=/tarballs
EOF
if cmp -s "$build/autogen.input.new" "$build/autogen.input"; then
  rm "$build/autogen.input.new"
else
  mv "$build/autogen.input.new" "$build/autogen.input"
fi

# Rootless Docker already maps container root to the invoking user.
user_args=(--user "$(id -u):$(id -g)")
if docker info --format '{{.SecurityOptions}}' 2>/dev/null | grep -q rootless; then
  user_args=()
fi

docker run --rm "${user_args[@]}" \
  -e HOME=/tmp -e container=docker \
  -v "$src:/core:ro" -v "$build:/build" -v "$tarballs:/tarballs" \
  -w /build "$IMAGE" bash -c '
    set -e
    [ -f config_host.mk ] || /core/autogen.sh
    make
  '

# 4. Collect the runtime files.
rm -rf "$out/lo" "$out/lo-xz"
mkdir -p "$out/lo" "$out/lo-xz"
for f in soffice.js soffice.wasm soffice.data soffice.data.js.metadata; do
  cp "$build/instdir/program/$f" "$out/lo/$f"
done

# 5. A form that fits in Git: xz -9e, split into parts below 100 MB.
#    Restore with: cat soffice.wasm.xz.* | xz -d > soffice.wasm
for f in soffice.js soffice.wasm soffice.data soffice.data.js.metadata; do
  xz -9e -T"$JOBS" -c "$out/lo/$f" | split -b "$PART_SIZE" -d -a 3 - "$out/lo-xz/$f.xz."
done
(cd "$out/lo" && sha256sum * > SHA256SUMS)
(cd "$out/lo-xz" && sha256sum *.xz.* > SHA256SUMS && cp ../lo/SHA256SUMS SHA256SUMS.raw)
# LibreOffice's license texts (MPL-2.0 and third-party notices) go with the binaries.
cp "$build/instdir/LICENSE" "$out/lo-xz/LICENSE"
cp "$build/instdir/NOTICE" "$out/lo-xz/NOTICE"

end=$(date +%s)
echo "build finished in $(( (end - start) / 60 )) minutes"
ls -l "$out/lo" "$out/lo-xz"
