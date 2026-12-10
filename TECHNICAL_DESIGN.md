# DSA Lab technical design

## 1. Feature inventory

| Area | Implemented features |
| --- | --- |
| Home and navigation | Interactive BFS preview, links to learning modules, About page, navigation drawer, topic breadcrumbs, and hash links to individual lessons and examples. |
| Graphs guide | Directed and undirected graphs, weights, paths, cycles, DAGs, edge lists, and adjacency lists. Nine practice cards link to CSES or LeetCode and provide a suggested approach and a runnable visual example. |
| Graph input | Nine presets and a custom edge-list editor with line numbers. Choose directed or undirected edges, weighted or unweighted input, and 0- or 1-based vertex labels. Apply or discard edits, collapse the panel, and load a compatible example when the selected algorithm rejects the current graph. |
| Graph visualization | Nine algorithms, a source and optional target for the four single-source searches, edge weights and direction arrows, node and edge highlighting, zoom, drag-to-pan, fit-to-view, an execution-state inspector, and a step transcript. Playback supports play/pause, previous/next, restart, timeline scrubbing, and four speeds from 0.5× to 4×. |
| Editorials and practice | Each graph algorithm has an editorial with its invariant, reasoning, complexity, worked example, and common contest pitfalls. Open an example or jump to a decision in the visualizer. The **Break the claim** exercise lets the learner change one edge weight and replay a counterexample to stopping Dijkstra at first discovery. |
| Code Playground | Editable C++17, Java 17, and Python 3 source, editable standard input, standard output, error output, and run status. Browse graph and modular arithmetic starters, carry the applied graph and its parameters over from the visualizer, reset the current starter, open a local source file, resume a local draft, or cancel a run. Mobile layouts expose Code, Input, and Output tabs. |
| Code replay | **Run & Visualize** captures trace events emitted by graph starters and replays them in a dialog. Reopen the last replay, view its transcript and output, and compare the recorded decisions with the reference trace to find the first difference. |
| Modular Arithmetic | Formula guide, worked example on counting pairs, custom linear congruences and presets, interactive multiplication map, solution and inverse results, and step-by-step Extended Euclid and Fermat traces. Three Playground examples cover a contest prime, a composite modulus, and a case without an inverse. |
| Game Theory | Play a subtraction game against the computer with a configurable pile and move set. View the move history and step through the dynamic-programming table to see which positions are winning and which moves lead to losing positions. |

### Graph algorithm catalog

| Algorithm | What the trace shows |
| --- | --- |
| Depth-first search | Vertex entry, the active stack, edge inspections, and backtracking. |
| Breadth-first search | Queue order, discovery, and shortest paths by number of edges. |
| Connected components | BFS restarts from unvisited vertices and assigns each component a group. |
| Kahn’s topological sort | The zero-indegree queue, placement order, and cycle detection. |
| Dijkstra | Min-heap entries, stale entries, relaxation, and finalized distances. |
| 0–1 BFS | Deque operations that put zero-cost improvements at the front and one-cost improvements at the back. |
| Bipartite check | Two-color assignment across components and conflicting edges. |
| Floyd–Warshall | Intermediate vertices and updates to the all-pairs distance matrix. |
| Kruskal | Weight-sorted edges, disjoint-set merges, cycle skips, and spanning tree or forest weight. |

The home page lists Trees, Sequences & Lists, and Dynamic Programming on the roadmap. The [Contest Math Workbench roadmap](CONTEST_MATH_WORKBENCH.md) also describes prime sieves and factorization, the Chinese remainder theorem, and combinatorics. Math Concepts currently exposes Modular Arithmetic and Game Theory.

## 2. Frontend-only architecture

DSA Lab is a single-page application written in HTML, CSS, and vanilla JavaScript using native ES modules. The static host serves the page, modules, styles, source templates, and bundled binary assets. The browser computes reference traces, runs code, renders graphs, and stores UI state. The project has no application server, compiler API, database, bundler, or frontend build step.

```mermaid
flowchart TD
    Host["Static host: app, starters, and C++ assets"]
    Upstream["Static runtime hosts: Java and Python assets"]

    subgraph Browser["Browser"]
        Router["Hash router and page shell"]
        Input["Graph input: parse, validate, and lay out"]
        Reference["JavaScript graph algorithms"]
        Stage["SVG stage, playback, and execution state"]
        Math["Math Concepts: calculation engines and lesson views"]
        Editor["Playground editor and standard input"]
        Worker["Web Worker: compile or interpret"]
        Output["Output and diagnostics"]

        Router --> Input
        Router --> Math
        Router --> Editor
        Input --> Reference --> Stage
        Input -->|"Applied graph and parameters"| Editor
        Editor -->|"Source and stdin"| Worker
        Worker --> Output
    end

    Host --> Router
    Host -->|"Starter files"| Editor
    Host -->|"C++ toolchain"| Worker
    Upstream --> Worker
```

| Source | Responsibility |
| --- | --- |
| [index.html](index.html), [app.js](app.js), [ui/graph-navigation.js](ui/graph-navigation.js) | Page shell, view mounting, hash routing, dialog wiring, and transitions between views. |
| [graph/](graph/), [algorithms/](algorithms/) | Input parsing, validation, presets, layout, algorithm implementations, and trace snapshots. |
| [ui/](ui/), [content/](content/), [styles/](styles/) | SVG stage, playback, inspector, learning pages, editorial and practice content, and responsive CSS. |
| [playground/](playground/), [starters/](starters/) | Source editing, file import, starter assembly, input snapshots, run orchestration, and replay comparison. |
| [runtime/](runtime/) | Static asset loading, language adapters, worker lifecycle, and output forwarding. |
| [math/](math/) | Modular arithmetic and subtraction-game computation and views. |
| [tests/](tests/) | Node tests for algorithms and trace logic, and Playwright tests for visualizers, navigation, and browser execution. |

The UI uses native textareas, selects, buttons, dialogs, range sliders, browser file input, and SVG. Navigation and playback controls have accessible labels. Automatic reference playback respects reduced-motion preferences. The selected language is stored in `localStorage`. Source drafts, stdin, editor position, and the last replay live in page memory and are lost on refresh.

## 3. Live graph visualizer

1. Clicking **Apply input** parses the `n m` header followed by exactly `m` edge rows with two or three integers per row. The parser builds a vertex list, an input-ordered edge list with stable IDs, and adjacency lists. It supports up to 30 vertices, 60 edges, and integer edge weights from −1,000,000 to 1,000,000. Invalid edits leave the last applied graph visible and pause playback.
2. Algorithm-specific validation checks the graph before running. Kahn requires directed input. Components, bipartite checking, and Kruskal require undirected input. Dijkstra and this Floyd–Warshall lesson use nonnegative weights, and 0–1 BFS requires weights of 0 or 1.
3. The selected JavaScript algorithm emits semantic steps such as inspecting an edge, discovering a vertex, improving a distance, or accepting an edge. The recorder uses `structuredClone` so each frame owns a snapshot of the state at that decision. Frame arrays allow backward steps and scrubbing without rerunning the algorithm.
4. A deterministic hop-layer layout puts vertices into columns using connectivity. The SVG stage draws the graph and updates vertex and edge highlights on each step. A camera adjusts the SVG `viewBox` for zoom and pan. The inspector reads the same frame to show the stack, queue, deque, heap, sorted edges, groups, per-vertex values, or Floyd–Warshall matrix as applicable.

Reference traces run on the main thread and hold their snapshots in memory. The small graph limits are part of that design, especially when Floyd–Warshall frames carry a distance matrix. This path uses the site's static JavaScript and works independently of the language toolchains.

## 4. Live code editing and browser execution

The Playground assembles a standalone starter from an algorithm implementation, language-specific entry point and I/O helpers, and graph settings. It fills stdin with the graph and, where applicable, a final line containing the source and optional target. The starter library gives each graph algorithm its own fixture and includes the three modular inverse examples. Reset restores the selected starter and its initial input. Local source files use the browser File API, accept `.cpp`, `.cc`, `.cxx`, `.java`, or `.py`, and are limited to 512 KiB.

Clicking **Run** passes the current source and stdin to the selected language adapter. The app forwards them to a Web Worker and receives status, output, diagnostics, and completion messages. Compiling or interpreting happens in that worker. The client fetches static runtime files and sends no code or stdin to a remote compiler endpoint.

| Language | Implementation | Asset delivery |
| --- | --- | --- |
| **C++17** | The vendored wasm-clang toolchain uses WebAssembly builds of Clang and LLD. The worker decompresses the compiler, linker, memory filesystem, and sysroot with `DecompressionStream`. Clang compiles the source into an object file, LLD links it into a WebAssembly module, and WASI glue runs it with stdin and output connected to the UI. A local compatibility header supplies common contest headers through `<bits/stdc++.h>`. | Four compressed `.gz.bin` files from the same static site, about 19.2 MB combined. The loader reports progress and reuses the compressed bytes in page memory. The suffix preserves the compressed payload for worker-side decompression. |
| **Java 17** | The Ristretto browser runtime provides compilation and JVM execution. The adapter checks for a `Main` class and inserts an initializer that supplies UTF-8 stdin via `System.in` before the class's existing static initializers. The downloaded worker is started from a Blob URL. | The worker, JDK class library, and WebAssembly modules are fetched from the Ristretto static site. The loader checks each file against a pinned SHA-256 digest with Web Crypto. The upstream playground can replace these fingerprinted URLs on redeploy. An HTTP failure includes the missing asset name. The real Java Playwright run checks that the current assets still compile and run starters. |
| **Python 3** | Pyodide 0.27.7 loads CPython compiled to WebAssembly in a worker. The worker uses Pyodide's stdin, stdout, and stderr hooks and runs the source with `runPythonAsync`. | Versioned runtime files load from jsDelivr. A preloaded worker can be consumed by one execution and is then terminated. |

The runtime loader imports adapters on demand. On a typical first visit, the app schedules C++ preloading after paint, and selecting a language can warm its adapter. Warming is skipped when the browser reports Data Saver. Runs use an `AbortController`, start with a three-minute setup deadline, and switch to a 15-second deadline when the adapter reports that the program is running. Cancellation and deadlines terminate the worker. Output is bounded at roughly 512 KB, with limits enforced at the worker or Playground layer depending on the adapter and stream.

## 5. How edited code becomes a graph replay

```mermaid
flowchart TD
    Action["Run & Visualize"] --> Draft["Current source, stdin, and starter settings"]
    Draft -->|"Stdin and graph settings"| Snapshot["Parse and validate graph input"]
    Draft -->|"Source and stdin"| Worker["Language worker"]
    Snapshot -->|"Input valid"| Worker
    Snapshot --> Reference["Reference trace on the same input"]
    Snapshot -->|"Parsed graph"| Replay["Replay dialog"]
    Worker -->|"Stdout"| Capture["Separate trace records from program output"]
    Worker -->|"Stderr"| Diagnostics["Diagnostics"]
    Capture -->|"Ordinary output"| Output["Output pane"]
    Capture -->|"Recorded events"| Replay
    Capture -->|"Recorded events"| Compare["Compare recorded decisions"]
    Reference --> Compare
    Compare -->|"First difference or match"| Replay
```

1. **Run & Visualize** parses the current stdin with the starter's graph settings, validates source and target, and computes a reference trace for that exact input.
2. Instrumented starter code writes newline-delimited stdout records beginning with `@trace ` followed by JSON. Each record includes an event kind and message, with an optional vertex and input-order edge ID. The capture layer handles lines split across worker messages, separates trace records from ordinary stdout, and retains up to 4,000 replay frames.
3. While the program runs, the dialog shows status. After it finishes, the shared graph stage and player replay the captured events. The comparison aligns supported decisions by kind, vertex, and edge, then seeks to the first difference. It also displays the reference result and the program's stdout.

Run & Visualize is available in graph starter contexts. Imported local files and math examples use **Run**. The replay observes events the program explicitly emits. Decision comparison is a teaching aid whose result depends on the instrumentation and event ordering.

## 6. Math engine

The modular visualizer solves `ax ≡ b (mod m)` using the extended Euclidean algorithm. It records quotient and remainder steps, shows the Bézout identity, lists all valid residues, and reports an inverse when the gcd is 1. Its multiplication map draws the mapping over moduli from 2 to 32. The Fermat view checks its prime-modulus and nonzero-residue conditions before tracing binary exponentiation. The standalone Playground inverse examples accept moduli up to 1,000,000,007.

The subtraction game builds a bottom-up table beginning with the losing state at zero stones. A pile is winning when a legal move reaches a losing state. That table drives both the computer's moves and the analysis view. The game accepts piles from 0 to 60 and up to eight distinct legal moves.

## 7. GitHub Pages deployment

1. Put the project files in the root of the GitHub publishing branch. Keep `index.html`, `.nojekyll`, and the asset directories together.
2. In the repository, open **Settings → Pages**. Choose **Deploy from a branch**, select the publishing branch and **/(root)**, then save. [GitHub Pages publishing setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. Open the published site, including a deep link such as `https://<owner>.github.io/<repository>/#graphs/visualizer/bfs`. Hash routing keeps the page request at the site root. Relative CSS, module, starter, worker, and binary URLs retain the repository path prefix. [GitHub Pages project site URLs](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

Serve over HTTPS in production for Web Crypto and browser runtime support. The host serves files only. C++ fetches the bundled toolchain from that host, while Java and Python also depend on their upstream static hosts for cold loads. The project ships without a service worker or an offline installation flow.

For local development, use `npm run dev` and open `http://127.0.0.1:5173`. The command uses Python's static HTTP server. Run `npm test` to exercise the Node test suite.

## 8. Verification

- **Automated tests.** The MVP run passed 15 Node tests and 22 Playwright tests. The browser suite steps through all nine graph visualizers, exercises both math lessons, checks navigation at three viewport widths, and runs all nine graph starters and three modular inverse cases in C++17, Java 17, and Python 3.
- **Project subpath.** A local `/dsa-lab/` smoke test loaded Modular Arithmetic and opened its composite-modulus Playground starter. Use the published Pages URL for production verification.
