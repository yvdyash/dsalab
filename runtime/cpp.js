import { loadAssets } from "./cpp-download.js";

export const preload = loadAssets;

export function run(source, stdin, signal, onStatus, onOutput, onError = () => {}) {
  return new Promise((resolve, reject) => {
    let worker;
    let settled = false;
    function finish(error) {
      if (settled) return;
      settled = true;
      worker?.terminate();
      signal.removeEventListener("abort", cancel);
      if (error) reject(error);
      else resolve();
    }
    function cancel() { finish(signal.reason || Error("Run cancelled.")); }
    signal.addEventListener("abort", cancel, { once: true });
    if (signal.aborted) return cancel();

    loadAssets(message => { if (!settled) onStatus(message); }).then(assets => {
      if (settled) return;
      worker = new Worker(new URL("./cpp-worker.js", import.meta.url), { type: "module" });
      worker.onerror = event => finish(Error(event.message || "C++ worker failed."));
      worker.onmessage = ({ data }) => {
        if (data.type === "status") onStatus(data.text);
        if (data.type === "stdout") onOutput(data.text);
        if (data.type === "stderr") onError(data.text);
        if (data.type === "failed") finish(Error(data.text));
        if (data.type === "complete") finish();
      };
      worker.postMessage({ assets, source, stdin });
    }).catch(finish);
  });
}
