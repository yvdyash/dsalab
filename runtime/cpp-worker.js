import { executeCpp } from "./cpp-execution.js";

self.onmessage = async ({ data }) => {
  const send = (type, text) => self.postMessage({ type, text });
  try {
    await executeCpp(data, send);
    send("complete");
  } catch (error) {
    send("failed", error.message || String(error));
  }
};
