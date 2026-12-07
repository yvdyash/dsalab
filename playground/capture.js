// Consume complete output lines only. Worker callbacks may split a JSON event across chunks.
export function capture(graph) {
  const frames = [],
    visited = new Set(),
    finished = new Set(),
    marked = new Set();
  let buffer = "",
    output = "",
    size = 0;
  function line(value) {
    if (value.startsWith("@trace ")) {
      try {
        const event = JSON.parse(value.slice(7));
        if (typeof event.message !== "string" || typeof event.kind !== "string")
          throw Error();
        const node = graph?.nodes.includes(event.node) ? event.node : null;
        const edge =
          Number.isInteger(event.edge) && graph?.edges[event.edge]
            ? event.edge
            : null;
        if (
          ["enter", "discover", "relax"].includes(event.kind) &&
          node !== null
        )
          visited.add(node);
        if (event.kind === "finish" && node !== null) finished.add(node);
        if (event.kind === "accept" && edge !== null) marked.add(edge);
        if (frames.length < 4000)
          frames.push({
            kind: event.kind,
            node,
            edge,
            message: event.message,
            visited: [...visited],
            finished: [...finished],
            marked: [...marked],
          });
        return;
      } catch {
        /* Preserve malformed trace lines as ordinary stdout. */
      }
    }
    output += value + "\n";
  }
  return {
    frames,
    get output() {
      return output;
    },
    write(chunk) {
      size += chunk.length;
      if (size > 512000) throw Error("Output exceeded 512 KB.");
      const parts = (buffer + chunk).split("\n");
      buffer = parts.pop();
      for (const text of parts) line(text.replace(/\r$/, ""));
    },
    finish() {
      if (buffer) line(buffer);
      buffer = "";
    },
  };
}
