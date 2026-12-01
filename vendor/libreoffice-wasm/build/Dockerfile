# Build environment for LibreOffice compiled to WebAssembly (Kandidu ADR 012).
#
# Emscripten 4.0.10 is the version LibreOffice's static/README.wasm.md and
# its lode docker setup use. It comes from the official emsdk image, pinned by
# digest. LibreOffice 26.8 needs GCC 13 or newer for the tools it builds for
# the build machine, so the base is Ubuntu 24.04 (GCC 13), also pinned.
FROM emscripten/emsdk:4.0.10@sha256:90b757eb11fa9a0e3ce4d2d9f76d932a56018e4accc37b5a28b2783751e60eb7 AS emsdk

FROM ubuntu:24.04@sha256:562111b88caa79c71391c0c4d3c2114a7d5c35915c20561fd893cb1e07929e6b

ENV DEBIAN_FRONTEND=noninteractive

# Tools LibreOffice's cross build needs on the build machine. Everything that
# ends up in the WebAssembly binary is built from LibreOffice's own source
# tarballs; these packages only run on the build machine.
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      autoconf automake bison bzip2 ca-certificates ccache curl file flex g++ gawk \
      gettext git gperf libtool make meson nasm ninja-build patch perl \
      pkg-config python3 python3-dev rsync unzip wget xz-utils zip \
 && rm -rf /var/lib/apt/lists/*

COPY --from=emsdk /emsdk /emsdk
ENV EMSDK=/emsdk \
    EMSDK_NODE=/emsdk/node/22.16.0_64bit/bin/node \
    PATH=/emsdk:/emsdk/upstream/emscripten:/emsdk/node/22.16.0_64bit/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

# The build runs as the invoking user (docker run --user), who needs a
# writable Emscripten cache.
RUN chmod -R a+rwX /emsdk/upstream/emscripten/cache
