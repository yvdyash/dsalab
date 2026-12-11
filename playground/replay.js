import { compare } from "./compare.js";
import { stage } from "../ui/stage.js";
import { player } from "../ui/player.js";
export function replayDialog() {
  const dialog = document.querySelector("#replay"),
    body = document.querySelector("#replayBody");
  const timer = document.querySelector("#replayElapsed");
  const progress = document.querySelector("#replayCompileProgress");
  const cancel = document.querySelector("#cancelReplayRun");
  function elapsed(text = "") {
    timer.hidden = !text;
    progress.hidden = !text;
    timer.textContent = text;
  }
  let playback;
  dialog.onclose = () => playback?.pause();
  function open() {
    if (!dialog.open) dialog.showModal();
  }
  function status(text) {
    playback?.pause();
    playback = undefined;
    body.className = "replay-content";
    body.textContent = text;
  }
  function show(run) {
    const { graph, frames, reference } = run;
    playback?.pause();
    if (!frames.length) {
      status(
        run.error ||
          "No trace events recorded. Add a trace call to visualize a decision.",
      );
      return;
    }
    body.className = "replay-content";
    body.innerHTML =
      '<div class="canvas"></div><div class="bar"></div><p class="caption"></p><button class="compare">Compare with reference</button><p class="comparison"></p><details><summary>Run output and transcript</summary><pre></pre></details>';
    const draw = stage(body.querySelector(".canvas"), graph);
    playback = player(body.querySelector(".bar"), (frame, i) => {
      draw(frame);
      body.querySelector(".caption").textContent = frame.message;
      run.position = i;
    });
    const position = run.position ?? 0;
    playback.set(frames);
    playback.seek(position);
    body.querySelector("pre").textContent = [
      run.error,
      run.output,
      ...frames.map((f) => f.message),
    ]
      .filter(Boolean)
      .join("\n");
    body.querySelector(".compare").onclick = () => {
      const difference = compare(run);
      if (difference.index !== undefined) playback.seek(difference.index);
      body.querySelector(".comparison").textContent =
        difference.message +
        " Reference result: " +
        reference.at(-1).message +
        " Your output: " +
        (run.output.trim() || "(empty)");
    };
  }
  return {
    open,
    status,
    show,
    elapsed,
    pending(value) {
      cancel.hidden = !value;
    },
  };
}
