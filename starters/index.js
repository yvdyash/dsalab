// Assemble an ordinary, standalone program from the selected algorithm and its I/O helpers.
const extensions = { cpp: "cpp", java: "java", python: "py" };
const algorithms = new Set([
  "dfs",
  "bfs",
  "components",
  "kahn",
  "dijkstra",
  "zeroone",
  "kruskal",
  "bipartite",
  "floyd",
]);
const searches = new Set(["dfs", "bfs", "dijkstra", "zeroone"]);
const assets = new Map();

async function readPart(path) {
  const url = new URL(path, import.meta.url);
  if (!assets.has(path)) {
    const response = await fetch(url);
    if (!response.ok)
      throw new Error("Could not load the starter program. Please retry.");
    assets.set(path, await response.text());
  }
  return assets.get(path);
}

export async function starter(language, algorithm, graph) {
  if (!Object.hasOwn(extensions, language) || !algorithms.has(algorithm)) {
    throw new Error("Unknown starter program.");
  }
  const part = (name) =>
    readPart(`./${language}/${name}.${extensions[language]}`);
  const [main, solution, report] = await Promise.all([
    part("main"),
    part(algorithm),
    searches.has(algorithm) ? part("report") : "",
  ]);
  const boolean = (value) =>
    language === "python" ? (value ? "True" : "False") : String(value);
  return main
    .replaceAll("{{DIRECTED}}", boolean(graph.directed))
    .replaceAll("{{WEIGHTED}}", boolean(graph.weighted))
    .replaceAll("{{BASE}}", Number(graph.base))
    .replace("{{SOLUTION}}", solution.trimEnd())
    .replace("{{REPORT}}", report.trimEnd());
}
