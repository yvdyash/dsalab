import { runtime } from "../runtime/index.js?v=2";
import { snapshot } from "./snapshot.js";
import { capture } from "./capture.js";
export function execution(ui, replay) {
  let controller, last;
  function status(text) {
    ui.status.textContent = text;
    if (ui.tracing) replay.status(text);
  }
  function cancel() {
    controller?.abort(Error("Run cancelled."));
  }
  async function start({ language, source, stdin, context, visualize }) {
    if (controller) return;
    const job = new AbortController();
    controller = job;
    ui.busy(true);
    ui.tracing = visualize;
    if (visualize) {
      replay.pending(true);
      replay.open();
    }
    ui.out.textContent = ui.err.textContent = "";
    let data, record, timeout, compileTimer;
    function updateElapsed(text = "") {
      ui.elapsed.textContent = text;
      ui.compileProgress.hidden = !text;
      if (visualize) replay.elapsed(text);
    }
    function deadline(ms) {
      clearTimeout(timeout);
      timeout = setTimeout(() => job.abort(Error("Run timed out.")), ms);
    }
    try {
      if (visualize) data = snapshot(stdin, context);
      record = capture(data?.graph);
      status("Preparing " + language + "…");
      deadline(180000);
      const adapter = await runtime(language);
      await adapter.run(
        source,
        stdin,
        job.signal,
        (message) => {
          const compilingJava = message === "Compiling Java";
          status(
            compilingJava
              ? "Compiling Java. This can take 10 seconds or more."
              : message,
          );
          clearInterval(compileTimer);
          updateElapsed();
          if (compilingJava) {
            const started = performance.now();
            const tick = () =>
              updateElapsed(
                `${Math.floor((performance.now() - started) / 1000)}s elapsed`,
              );
            tick();
            compileTimer = setInterval(tick, 1000);
          }
          if (/^running\b/i.test(message)) deadline(15000);
        },
        (text) => {
          try {
            record.write(String(text));
            ui.out.textContent = record.output;
          } catch (error) {
            job.abort(error);
          }
        },
        (message) => {
          ui.err.textContent = (ui.err.textContent + message).slice(0, 512000);
        },
      );
      if (job.signal.aborted) throw job.signal.reason;
      status("Finished");
    } catch (error) {
      const message = job.signal.aborted
        ? job.signal.reason?.message
        : error.message;
      ui.err.textContent += message || "Execution failed.";
      status("Stopped");
    } finally {
      clearInterval(compileTimer);
      updateElapsed();
      clearTimeout(timeout);
      record?.finish();
      ui.out.textContent = record?.output ?? "";
      if (visualize) {
        replay.pending(false);
        last = {
          ...data,
          algorithm: context.algo,
          frames: record?.frames ?? [],
          output: ui.out.textContent,
          error: ui.err.textContent,
        };
        replay.show(last);
        ui.last.hidden = false;
      }
      ui.tracing = false;
      controller = null;
      ui.busy(false);
    }
  }
  return {
    start,
    cancel,
    reopen() {
      if (last) {
        replay.open();
        replay.show(last);
      }
    },
  };
}
