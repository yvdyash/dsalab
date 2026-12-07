# Browser C++ toolchain

The four gzip payloads and WASI glue are from [binji/wasm-clang at revision 648c4a8](https://github.com/binji/wasm-clang/tree/648c4a89997a351eef75cdaec3ef5b89d4937dec). The .bin suffix keeps static hosts from applying an extra HTTP content encoding. The files uncompress inside the execution worker. The upstream licenses are included here.

Local changes to shared.js export the compiler API as an ES module, preserve the stdout/stderr descriptor, and suppress the glue's extra newline after program exit.
