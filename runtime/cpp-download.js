// Keep the compressed toolchain reusable across runs; each program gets a fresh worker.
const sizes = { clang: 10578936, lld: 6745206, memfs: 18842, "sysroot.tar": 1833103 };
const totalBytes = Object.values(sizes).reduce((sum, size) => sum + size, 0);
const listeners = new Set();
let pending, downloaded = 0;

function progress() {
  const percent = Math.min(100, Math.floor(downloaded * 100 / totalBytes));
  for (const listener of listeners) listener(`Loading C++ toolchain · ${percent}%`);
}

async function download(name) {
  const url = new URL(`./cpp-assets/${name}.gz.bin`, import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw Error(`C++ asset ${name} returned HTTP ${response.status}.`);
  const reader = response.body.getReader();
  const bytes = new Uint8Array(sizes[name]);
  let offset = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes.set(value, offset);
    offset += value.length;
    downloaded += value.length;
    progress();
  }
  if (offset !== bytes.length) throw Error(`Incomplete C++ asset: ${name}. Retry the download.`);
  return [name, bytes];
}

export async function loadAssets(onStatus = () => {}) {
  if (!pending) {
    downloaded = 0;
    pending = Promise.all(Object.keys(sizes).map(download)).then(Object.fromEntries)
      .catch(error => { pending = undefined; throw error; });
  }
  listeners.add(onStatus);
  progress();
  try { return await pending; }
  finally { listeners.delete(onStatus); }
}
