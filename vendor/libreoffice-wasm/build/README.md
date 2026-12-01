# LibreOffice WebAssembly build for Kandidu (ADR 012)

`build.sh` builds LibreOffice as WebAssembly from LibreOffice's official sources. The build is headless, Writer-only and uses pthreads. Kandidu uses it for in-browser DOCX→PDF conversion. It follows the section "Building headless LibreOffice as WASM for use in another product" in LibreOffice's `static/README.wasm.md`. The only change to LibreOffice is `fonts-only-kandidu.patch`, which limits the fonts in `soffice.data` (see "Fonts").

## Pinned inputs

| Input | Version |
|---|---|
| LibreOffice | tag `libreoffice-26.8.3.1`, commit `861effc5289d539f15c4c18d1ba8579ffd78728b` (checked by the script) |
| Emscripten | 4.0.10 (`emscripten/emsdk:4.0.10@sha256:90b757eb…60eb7`) |
| Build OS | Ubuntu 24.04 (`ubuntu:24.04@sha256:562111b8…7e6b`), GCC 13 |
| Third-party sources | tarballs LibreOffice downloads and checks against its own pinned SHA-256 sums |

The system packages are listed in the `Dockerfile`. They run only on the build machine: autoconf, automake, bison, bzip2, ccache, curl, flex, g++, gawk, gettext, git, gperf, libtool, make, meson, nasm, ninja-build, patch, perl, pkg-config, python3(-dev), rsync, unzip, wget, xz-utils and zip.

The host needs bash, git, Docker (rootful or rootless), xz, sha256sum and split. The build runs as your user and never as root. For rootless Docker, the script sets the `container=docker` flag that LibreOffice's Makefile accepts.

## Configure options

```
--host=wasm32-local-emscripten --disable-gui --with-wasm-module=writer
--with-package-format=emscripten --disable-debug --disable-crashdump
--without-docrepair-fonts
```

Do **not** add `--disable-dependency-tracking`. In this static build, gbuild then never writes the transitive library list for the final `soffice.js` link, and the link fails with undefined `typelib_*` symbols.

## Fonts

LibreOffice has no configure option for a font subset (`--without-fonts` drops all bundled fonts). So `build.sh` applies `fonts-only-kandidu.patch` to the source before building. The patch filters the file list that `static/CustomTarget_emscripten_fs_image.mk` hands to Emscripten's file packager. Only these files from `share/fonts/truetype` go into `soffice.data`, each in Regular, Bold, Italic/Oblique and Bold Italic/Bold Oblique:

| Font | Stands in for |
|---|---|
| Liberation Sans, Serif, Mono | Arial, Times New Roman, Courier New |
| Carlito, Caladea | Calibri, Cambria |
| DejaVu Sans, DejaVu Serif, DejaVu Sans Mono | fallback for symbols, for example ⬤ U+2B24 (Segoe UI Symbol), which of the kept fonts only DejaVu Sans covers |
| OpenSymbol (`opens___.ttf`) | bullets (Word's Symbol bullets) and formulas |

Everything else is dropped: Noto, Hebrew (Culmus, Libre Hebrew), Arabic (Amiri, Reem, Scheherazade, Alef), Linux Libertine/Biolinum, Liberation Sans Narrow, and DejaVu Condensed, ExtraLight and Math. `fc_local.conf`, with fontconfig's aliases such as Calibri→Carlito, stays. LibreOffice still builds and installs all fonts in `instdir`; the patch only affects the WebAssembly image and changes no compiled code. To change the set, edit `gb_emscripten_fs_image_keep_fonts` in the patch.

To apply the patch to an existing build tree, rerun `build.sh`. It only regenerates `soffice.data` and relinks `soffice.js` (about 11 minutes); `soffice.wasm` and `soffice.js` come out byte-identical.

## Usage

```
./build.sh [WORK_DIR]     # default ./work; about 30 GB, ~5 h cold on 4 cores / 16 GB
```

Output:

- `WORK_DIR/out/lo/`: `soffice.js`, `soffice.wasm`, `soffice.data`, `soffice.data.js.metadata` and `SHA256SUMS`. Serve these as `public/office/lo/`.
- `WORK_DIR/out/lo-xz/`: the same files compressed with `xz -9e` and split into parts of at most 95 MB (`<file>.xz.000`, `.001`, …), plus `SHA256SUMS` (parts), `SHA256SUMS.raw` (decompressed files), and LibreOffice's `LICENSE` and `NOTICE`. This is the form to check into Git. Every file is below GitHub's 100 MB limit, while the raw `soffice.wasm` (≈123 MB) is not.

## Restoring in Kandidu at build time

```
cat soffice.wasm.xz.* | xz -d > public/office/lo/soffice.wasm
```

Do this for each of the four files, then check the result against `SHA256SUMS.raw`. `scripts/fetch-office-engine.mjs` already decompresses `*.xz.000` with `xz`. Switch it to read the parts from the repository instead of fetching them, concatenate all parts of each file in order before `xz -d`, and pin the new hashes.

## Licenses

This script and Dockerfile can be MIT-licensed with Kandidu. The binaries are LibreOffice (MPL-2.0) with third-party components under their own licenses, so ship the bundled `LICENSE` and `NOTICE` with them.
