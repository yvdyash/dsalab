let cached;
function instance() {
  const worker = new Worker(new URL("./python-worker.js", import.meta.url));
  const ready = new Promise((resolve, reject) => {
    worker.onerror = (e) =>
      reject(Error(e.message || "Python download failed."));
    worker.onmessage = ({ data }) =>
      data.type === "ready" ? resolve() : reject(Error(data.text));
  });
  return { worker, ready };
}
export async function preload() {
  cached ??= instance();
  const current = cached;
  try {
    await current.ready;
  } catch (e) {
    current.worker.terminate();
    if (cached === current) cached = null;
    throw e;
  }
}
export async function run(
  source,
  stdin,
  signal,
  onStatus,
  onOutput,
  onError = () => {},
) {
  const current = cached ?? instance();
  cached = null;
  return new Promise((resolve, reject) => {
    const { worker } = current;
    function finish(error) {
      worker.terminate();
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
    onStatus("Loading Python");
    current.ready.then(() => {
      if (signal.aborted) return;
      onStatus("Running");
      worker.onerror = (e) => finish(Error(e.message));
      worker.onmessage = ({ data }) => {
        if (data.type === "out") onOutput(data.text);
        if (data.type === "err") onError(data.text);
        if (data.type === "error") finish(Error(data.text));
        if (data.type === "done") finish();
      };
      worker.postMessage({ source, stdin });
    }, finish);
  });
}
