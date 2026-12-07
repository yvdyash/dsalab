import test from "node:test";
import assert from "node:assert/strict";
import { parseGraph, incompatibility } from "../graph/input.js";
import { presets } from "../graph/presets.js";
import { trace } from "../algorithms/index.js";
import { capture } from "../playground/capture.js";
import { snapshot } from "../playground/snapshot.js";
function graph(id) {
  return parseGraph(presets[id].text, presets[id]);
}
function result(id, preset = id) {
  return trace(id, graph(preset), 1).at(-1);
}
test("default traversals respect input order", () => {
  assert.deepEqual(result("dfs", "branching").order, [1, 2, 4, 3, 5, 7, 6]);
  assert.deepEqual(
    Object.values(result("bfs", "branching").values),
    [0, 1, 1, 2, 3, 3, 4],
  );
});
test("weighted and structural examples", () => {
  assert.equal(result("zeroone").values[7], 1);
  assert.equal(result("dijkstra").values[7], 8);
  assert.match(result("kruskal").message, /cost 15/);
  assert.match(result("components").message, /3 components/);
  assert.deepEqual(result("kahn").order, [1, 2, 3, 4, 5, 6, 7]);
  assert.match(result("kahn", "cycle").message, /5, 6, 7/);
});
test("validation, unreachable vertices and self loops", () => {
  assert.throws(() => parseGraph("7 2\n1 2", presets.branching));
  const g = parseGraph("3 2\n0 0\n0 1", {
    base: 0,
    directed: false,
    weighted: false,
  });
  assert.match(trace("dfs", g, 0, 2).at(-1).message, /unreachable/);
  assert.equal(trace("bfs", g, 0, 0).at(-1).values[0], 0);
  assert.ok(incompatibility("kahn", g));
});
test("partial worker lines and separate trace events", () => {
  const c = capture(graph("branching"));
  c.write("@tra");
  c.write('ce {"kind":"enter","node":1,"message":"Enter"}\nOrder: 1');
  c.finish();
  assert.equal(c.frames.length, 1);
  assert.equal(c.output, "Order: 1\n");
});
test("edited stdin produces an independent replay", () => {
  const x = snapshot("2 1\n1 2\n2 1", {
    graph: graph("branching"),
    algo: "dfs",
  });
  assert.deepEqual(x.reference.at(-1).marked, [0]);
});

import { compare } from "../playground/compare.js";
test("comparison catches a changed decision on the same edge", () => {
  const event = { kind: "Inspect", node: 1, edge: 0, message: "Inspect" };
  const actual = { ...event, kind: "skip", message: "Skip 2" };
  const reference = { ...event, kind: "Relax", message: "Improve 2" };
  assert.equal(
    compare({
      algorithm: "dijkstra",
      frames: [event, actual],
      reference: [event, reference],
    }).index,
    1,
  );
});

test("bipartite traversal colors every component and rejects odd cycles", () => {
  assert.match(result("bipartite", "teams").message, /^Teams: 1 2 2 1 1 2 1$/);
  assert.match(result("bipartite", "components").message, /^Impossible/);
});

test("Floyd–Warshall replays pivot updates and keeps unreachable pairs infinite", () => {
  const frames = trace("floyd", graph("floyd"), 1);
  assert.equal(frames.find((f) => f.kind === "Initialize").matrix[0][2], 12);
  assert.equal(
    frames.find((f) => f.kind === "Pivot" && f.node === 2).matrix[0][2],
    8,
  );
  assert.equal(frames.at(-1).matrix[0][3], 9);
  assert.equal(frames.at(-1).matrix[0][6], Infinity);
});

test("shortest-path methods agree on a directed, 0-based graph with parallel edges", () => {
  const input = [
    "5 6",
    "0 1 1",
    "0 1 0",
    "0 2 1",
    "1 2 0",
    "2 3 1",
    "3 0 0",
  ].join("\n");
  const graph = parseGraph(input, { base: 0, directed: true, weighted: true });
  const expected = [
    [0, 0, 0, 1, Infinity],
    [1, 0, 0, 1, Infinity],
    [1, 1, 0, 1, Infinity],
    [0, 0, 0, 0, Infinity],
    [Infinity, Infinity, Infinity, Infinity, 0],
  ];
  assert.deepEqual(trace("floyd", graph).at(-1).matrix, expected);
  for (const source of graph.nodes) {
    for (const algorithm of ["dijkstra", "zeroone"]) {
      const { values } = trace(algorithm, graph, source).at(-1);
      assert.deepEqual(
        graph.nodes.map((v) => values[v] ?? Infinity),
        expected[source],
      );
    }
  }
});

test("Kruskal handles negative weights, loops, parallel edges, and disconnected input", () => {
  const graph = parseGraph("4 4\n0 0 -8\n0 1 -3\n0 1 4\n1 2 1", {
    base: 0,
    directed: false,
    weighted: true,
  });
  const forest = trace("kruskal", graph).at(-1);
  assert.match(forest.message, /forest/i);
  assert.match(forest.message, /cost -2/);
  assert.deepEqual(forest.marked, [1, 3]);
});
