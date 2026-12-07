import Toolchain from "./cpp-assets/shared.js";

let contestHeader;
async function installContestHeader(fs) {
  contestHeader ??= fetch(
    new URL("./cpp-headers/bits/stdc++.h", import.meta.url),
  )
    .then((response) => {
      if (!response.ok) throw Error("Unable to load the C++ contest header.");
      return response.arrayBuffer();
    })
    .catch((error) => {
      contestHeader = undefined;
      throw error;
    });
  const contents = await contestHeader;
  fs.addDirectory("include/bits");
  fs.addFile("include/bits/stdc++.h", contents);
}

function expand(bytes) {
  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).arrayBuffer();
}

export async function executeCpp({ source, stdin, assets }, send) {
  send("status", "Preparing C++ compiler");
  const decoders = { 1: new TextDecoder(), 2: new TextDecoder() };
  let bytesWritten = 0;

  // The upstream WASI glue hands us one byte per character. Decode incrementally
  // because UTF-8 output may be split across multiple writes.
  function hostWrite(message, fd) {
    if (!fd) return;
    bytesWritten += message.length;
    if (bytesWritten > 524288) throw Error("C++ output exceeded 512 KiB.");
    const bytes = Uint8Array.from(message, (c) => c.charCodeAt(0));
    const text = decoders[fd]
      .decode(bytes, { stream: true })
      .replace(/\x1b\[[;\d]*m/g, "");
    send(fd === 1 ? "stdout" : "stderr", text);
  }

  const api = new Toolchain({
    readBuffer: (name) => expand(assets[name]),
    compileStreaming: async (name) =>
      WebAssembly.compile(await expand(assets[name])),
    hostWrite,
  });
  api.hostLog = () => {};
  api.hostLogAsync = (_label, promise) => promise;
  api.clangCommonArgs.push("-std=c++17");
  await api.ready;
  await installContestHeader(api.memfs);
  send("status", "Compiling C++17");
  await api.compile({
    input: "main.cc",
    contents: new TextEncoder().encode(source),
    obj: "main.o",
  });
  await api.link("main.o", "main.wasm");
  const program = await WebAssembly.compile(
    api.memfs.getFileContents("main.wasm"),
  );
  api.memfs.setStdinStr(
    Array.from(new TextEncoder().encode(stdin), (b) =>
      String.fromCharCode(b),
    ).join(""),
  );
  send("status", "Running");
  await api.run(program, "main.wasm");
}
