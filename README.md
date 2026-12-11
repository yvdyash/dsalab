# DSA Lab

DSA Lab is a static learning workspace for data structures, algorithms, and competitive programming. Use the Graph Visualizer to step through nine graph algorithms, then read the editorials and try related judge problems. Math Concepts covers modular arithmetic and subtraction games. Dynamic Programming covers Factorial, Fibonacci, Climbing Stairs, and Frog 1, with interactive traces and runnable code. The Playground runs editable C++17, Java 17, and Python 3 examples in the browser.

## Architecture

```mermaid
flowchart TD
    Host["Static host"] --> App["DSA Lab in the browser"]
    App --> Graph["Graph Visualizer: JavaScript reference traces"]
    App --> Math["Math Concepts: calculations and interactive views"]
    App --> Playground["Playground: editable code and input"]
    Playground --> Worker["Web Worker: C++17, Java 17, or Python 3"]
    Worker --> Output["Output and diagnostics"]
    Worker -->|"Graph trace events"| Replay["Graph replay dialog"]
```

The visualizer generates its own reference trace. **Run & Visualize** executes the edited graph program and replays the events it emits. Source code and standard input stay in the browser. See the [technical design](TECHNICAL_DESIGN.md) for the runtime and replay data flow.

## Run locally

Run `npm run dev` with Python 3 installed, then open <http://127.0.0.1:5173>. The app loads modules, starter files, and workers over HTTP. There is no build step.

## Run the tests

| Command | Coverage |
|---|---|
| `npm test` | Algorithm results, graph input validation, trace capture and comparison, Python starter behavior for all nine graph algorithms, and math correctness. |
| `npm run test:browser` | All nine graph visualizers and editorials, modular arithmetic and game theory interactions, site routes at three viewport sizes, file import, starter switching, and actual Playground runs of all graph and modular inverse starters in C++17, Java 17, and Python 3. |
| `npm run test:all` | Both suites. |

For the browser tests, use Node.js 20 or later. Run `npm ci` and `npx playwright install chromium` once. The tests start a local static server on port 5174 and use the browser toolchains. Python and Java execution require access to the toolchains’ asset hosts.

## Project map

| Directory | Responsibility |
|---|---|
| `graph/` | Parse edge lists, validate algorithm inputs, define fixtures and position vertices. |
| `algorithms/` | Generate deterministic reference traces independently of the interface. |
| `ui/` | Draw the graph, control playback, inspect state and present editorials. |
| `playground/` | Manage editor drafts, run snapshots, trace capture and replay comparison. |
| `starters/{cpp,java,python}/` | One source file per algorithm and language. The loader combines the selected solution with that language’s shared program entry point and output helpers. |
| `math/` | Math Concepts lessons, interactive tools, and calculation engines. |
| `starters/math/` | Standalone modular inverse examples. |
| `runtime/` | Prepare and execute language toolchains in the browser. |
| `styles/` | Shared styling and responsive workspace layouts. |

C++ starters use the GNU-style `<bits/stdc++.h>` header. The browser compiler provides a compatibility header for common contest headers. When compiling elsewhere, use a toolchain that supplies `bits/stdc++.h` or replace it with the standard headers used by the program.

## Static hosting

Publish the project root to a static host. On GitHub Pages, use **Deploy from a branch** with the project root as the folder. The app uses relative assets and hash navigation. Language toolchains require network access on first use. The reference visualizer has no runtime dependency on a compiler service.
