// Align observable decisions shared by the starters and the more detailed teaching trace.
const kinds = {
  inspect: "inspect",
  pivot: "pivot",
  relax: "relax",
  accept: "accept",
  enter: "enter",
  backtrack: "finish",
  finish: "finish",
  dequeue: "pop",
  finalize: "pop",
  emit: "pop",
  pop: "pop",
  discover: "discover",
  skip: "skip",
};
function decisions(frames, algorithm) {
  const results = [];
  for (const [index, frame] of frames.entries()) {
    const original = frame.kind.toLowerCase();
    let kind = kinds[original];
    if (!kind) continue;
    if (algorithm === "components") {
      if (kind === "skip" || kind === "finish") continue;
      if (kind === "enter") kind = "discover";
    }
    if (algorithm === "bfs" && kind === "finish") continue;
    if (algorithm === "kahn" && kind === "discover") continue;
    // DFS enters a node in a separate step after inspecting its incoming edge.
    const edge = kind === "enter" ? null : frame.edge;
    results.push({
      index,
      message: frame.message,
      key: [kind, frame.node, edge].join("/"),
    });
  }
  return results;
}
export function compare(run) {
  const actual = decisions(run.frames, run.algorithm);
  const expected = decisions(run.reference, run.algorithm);
  let i = 0;
  while (
    i < actual.length &&
    i < expected.length &&
    actual[i].key === expected[i].key
  )
    i++;
  if (i === actual.length && i === expected.length)
    return { message: "The recorded decisions match." };
  return {
    index: actual[i]?.index ?? run.frames.length - 1,
    message:
      "First differing decision. Your run: " +
      (actual[i]?.message ?? "ended") +
      ". Reference: " +
      (expected[i]?.message ?? "ended") +
      ".",
  };
}
