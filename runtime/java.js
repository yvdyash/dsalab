import { download } from "./java/download.js?v=2";
import { javaRequest } from "./java/request.js";
export async function preload() {
  await download();
}
export async function run(
  source,
  stdin,
  signal,
  onStatus,
  onOutput,
  onError = () => {},
) {
  onStatus("Loading Java 17");
  const request = javaRequest(source, stdin);
  return new Promise((resolve, reject) => {
    let worker;
    function finish(error) {
      worker?.terminate();
      signal.removeEventListener("abort", cancel);
      if (error) reject(error);
      else resolve();
    }
    function cancel() {
      finish(signal.reason || Error("Cancelled"));
    }
    signal.addEventListener("abort", cancel, { once: true });
    if (signal.aborted) {
      cancel();
      return;
    }
    download()
      .then(({ workerURL, files }) => {
        if (signal.aborted) return;
        worker = new Worker(workerURL, { type: "module" });
        worker.onerror = (e) =>
          finish(Error(e.message || "The Java worker stopped."));
        worker.onmessage = ({ data }) => {
          switch (data.type) {
            case "phase":
              onStatus(
                {
                  loading: "Preparing Java",
                  compiling: "Compiling Java",
                  running: "Running Java",
                }[data.phase] ?? data.phase,
              );
              break;
            case "output":
              (data.stream === "stderr" ? onError : onOutput)(data.text);
              break;
            case "done":
              finish(
                data.exitCode
                  ? Error("Java exited with code " + data.exitCode)
                  : null,
              );
              break;
            case "error":
              finish(Error(data.message || "Java execution failed."));
              break;
          }
        };
        worker.postMessage({ request, assets: files });
      })
      .catch(finish);
  });
}
