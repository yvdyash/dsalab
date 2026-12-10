import { assets } from "./assets.js?v=2";
const upstream = "https://theseus-rs.github.io/ristretto/";
let pending;

async function verifiedFile(name, [path, digest]) {
  const response = await fetch(upstream + path, { cache: "force-cache" });
  if (!response.ok)
    throw Error(
      `Java toolchain asset "${name}" could not be downloaded (HTTP ${response.status}).`,
    );
  const bytes = new Uint8Array(await response.arrayBuffer());
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  const actual = Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  if (actual !== digest)
    throw Error("Java toolchain verification failed. Reload and retry.");
  return bytes;
}

export function download() {
  pending ??= Promise.all(
    Object.entries(assets).map(async ([name, asset]) => [
      name,
      await verifiedFile(name, asset),
    ]),
  )
    .then((entries) => {
      const files = new Map(entries);
      const workerURL = URL.createObjectURL(
        new Blob([files.get("worker")], { type: "text/javascript" }),
      );
      files.delete("worker");
      return { workerURL, files: Array.from(files) };
    })
    .catch((error) => {
      pending = undefined;
      throw error;
    });
  return pending;
}
