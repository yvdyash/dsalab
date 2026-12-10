const modules = {
  cpp: () => import("./cpp.js"),
  java: () => import("./java.js?v=2"),
  python: () => import("./python.js"),
};
export function runtime(id) {
  return modules[id]();
}
export function warm(id) {
  if (navigator.connection?.saveData) return;
  runtime(id)
    .then((adapter) => adapter.preload(() => {}))
    .catch(() => {
      /* Run retries with visible status. */
    });
}
export function warmAfterPaint() {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if ("requestIdleCallback" in window)
        requestIdleCallback(() => warm("cpp"), { timeout: 2500 });
      else setTimeout(() => warm("cpp"), 400);
    }),
  );
}
