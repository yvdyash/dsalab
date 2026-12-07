import { trace } from "../algorithms/index.js";
import { parseGraph } from "../graph/input.js";
import { presets } from "../graph/presets.js";
import { player } from "./player.js";
import { stage } from "./stage.js";

export function mountHomePreview(host) {
  const preset = presets.branching;
  const graph = parseGraph(preset.text, preset);
  const draw = stage(host.querySelector(".hero-graph"), graph, {
    interactive: false,
  });
  const caption = host.querySelector(".preview-caption");
  const playback = player(
    host.querySelector(".preview-player"),
    (frame, step) => {
      draw(frame);
      caption.textContent =
        step === 0
          ? "Start at vertex 1. Watch the search discover vertices one layer at a time."
          : frame.message;
    },
  );
  const highlights = trace("bfs", graph, 1).filter((frame) =>
    ["Ready", "Discover", "Result"].includes(frame.kind),
  );
  playback.set(highlights);
  return playback;
}
