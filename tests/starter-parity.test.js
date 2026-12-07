import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { catalog, hasSource, trace } from "../algorithms/index.js";
import { presets } from "../graph/presets.js";
import { parseGraph } from "../graph/input.js";
import { capture } from "../playground/capture.js";
import { compare } from "../playground/compare.js";
import { starter } from "../starters/index.js";

// Load the same static files the browser editor fetches over HTTP.
test("each Python starter agrees with the reference decisions on its own fixture", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async (url) => new Response(await readFile(url)),
  );
  for (const [algorithm, entry] of Object.entries(catalog)) {
    const fixture = presets[entry[3]];
    const graph = parseGraph(fixture.text, fixture);
    const source = await starter("python", algorithm, graph);
    const input = fixture.text + (hasSource(algorithm) ? "\n1" : "") + "\n";
    const result = spawnSync("python3", ["-c", source], {
      input,
      encoding: "utf8",
    });
    assert.equal(result.status, 0, result.stderr);
    const recorded = capture(graph);
    recorded.write(result.stdout);
    recorded.finish();
    const comparison = compare({
      frames: recorded.frames,
      reference: trace(algorithm, graph, 1),
      algorithm,
    });
    assert.equal(
      comparison.index,
      undefined,
      algorithm + ": " + comparison.message,
    );
  }
});
