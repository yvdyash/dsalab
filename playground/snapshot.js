import { parseGraph, incompatibility } from "../graph/input.js";
import { hasSource, trace } from "../algorithms/index.js";
export function programInput({ graph, algo, source, target }) {
  return (
    graph.text.trim() +
    (hasSource(algo)
      ? "\n" + [source, target].filter((v) => v !== null).join(" ")
      : "") +
    "\n"
  );
}
export function snapshot(stdin, context) {
  const rows = stdin
    .trim()
    .split(/\r?\n/)
    .filter((line) => line.trim());
  const params = hasSource(context.algo) ? rows.pop()?.trim().split(/\s+/) : [];
  const graph = parseGraph(rows.join("\n"), context.graph);
  if (
    hasSource(context.algo) &&
    (!params?.length ||
      params.length > 2 ||
      params.some((s) => !/^\d+$/.test(s) || !graph.nodes.includes(Number(s))))
  )
    throw Error("The final line needs a valid source and optional target.");
  const issue = incompatibility(context.algo, graph);
  if (issue) throw Error(issue);
  return {
    graph,
    reference: trace(
      context.algo,
      graph,
      Number(params[0]),
      params[1] === undefined ? null : Number(params[1]),
    ),
  };
}
