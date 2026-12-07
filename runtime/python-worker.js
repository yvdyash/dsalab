const base = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
async function initialize() {
  importScripts(base + "pyodide.js");
  return loadPyodide({ indexURL: base });
}
const ready = initialize();
ready
  .then(() => postMessage({ type: "ready" }))
  .catch((e) => postMessage({ type: "error", text: e.message }));
onmessage = async ({ data }) => {
  try {
    const py = await ready;
    const lines = data.stdin.split(/\r?\n/);
    py.setStdin({ stdin: () => lines.shift() });
    let size = 0;
    function write(type, text) {
      size += text.length + 1;
      if (size > 512000) throw Error("Output exceeded 512 KB.");
      postMessage({ type, text: text + "\n" });
    }
    py.setStdout({ batched: (s) => write("out", s) });
    py.setStderr({ batched: (s) => write("err", s) });
    await py.runPythonAsync(data.source);
    postMessage({ type: "done" });
  } catch (e) {
    postMessage({ type: "error", text: e.message });
  }
};
