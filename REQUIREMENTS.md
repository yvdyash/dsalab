# DSA Lab · Product requirements

**Status** Product requirements for the Graphs and Playground experience. The MVP includes the Graphs guide, Graph Visualizer, and Playground. Trees, Sequences & Lists, and Dynamic Programming remain planned. See the [technical design](TECHNICAL_DESIGN.md) for the current implementation.

The [Contest Math Workbench design](CONTEST_MATH_WORKBENCH.md) covers the two shipped Math Concepts lessons and the planned tools.

## 1. Primary journey

```mermaid
flowchart LR
    Home["Home"] --> Guide["Graphs guide"]
    Guide --> Visualizer["Graph Visualizer"]
    Visualizer -->|"Read editorial"| Editorial["Editorial dialog"]
    Visualizer -->|"Open Playground"| Playground["Playground"]
    Home -->|"Direct navigation"| Playground
    Playground -->|"Run & Visualize on a graph starter"| Replay["Replay dialog"]
```

1. From the Graphs guide, open Graph Visualizer to see an editable example at the top and its rendered graph directly below. Default to an undirected, unweighted, 1-based graph and DFS from vertex 1. Initial playback is paused at the start so a beginner can inspect the input.
2. Choose an algorithm from a grouped selector above the drawing. Update its parameter controls, show the starting state, then play automatically. Each algorithm must have a runnable example one selection away. Preserve the current graph whenever compatible.
3. Watch the drawing, the algorithm’s working data, and a one-sentence explanation change together. Back and Next move by one decision, including decisions to skip an edge. Keep the drawing in place across steps.
4. Choose **Read editorial** for an editorial or **Open Playground** for runnable code. Both actions are secondary to the visualization. Neither is needed to enter input, change algorithms, or watch a complete run.

## 2. Page anatomy and visual design

| Order | Region | Required behavior |
|---|---|---|
| 1 | Subject navigation | Graphs selected. Support direct navigation to the Graphs view. |
| 2 | Graph input | Compact monospace edge-list editor, direction, weight mode, label base, example picker, Apply. Show vertex and edge counts from the applied header. Let the input panel collapse after inspection. |
| 3 | Visualizer toolbar | Algorithm selector, relevant parameters, Read editorial, Open Playground. Keep Play prominent below the graph. Use labels alongside unfamiliar icons. |
| 4 | Graph stage | Largest surface. Draw edges beneath labeled nodes. Use arrowheads for directed edges. Keep weight labels legible during highlights. Allow pan, zoom and Fit graph. |
| 5 | State and playback | Desktop places working data beside the stage. Show current action, playback controls and step count immediately adjacent to the drawing. Mobile stacks working data below playback. |
| 6 | Result | On completion show the answer appropriate to the task, with its vertices or edges emphasized on the same drawing. |

Use a restrained neutral background, high-contrast type, one accent for controls, and consistent spacing in multiples of 4 px. Reserve saturated graph colors for algorithm state. Use a double ring for the active vertex, a filled marker for discovered vertices, a check for finished vertices, and a heavier stroke for a result edge. Pair temporary edge highlights with verbs such as “Inspect”, “Skip”, and “Accept”. Show a compact legend specific to the selected algorithm. Use tabular numerals for distances, costs and indices.

At 1280 × 800 the initial screen should show the sample input, graph and Play control without scrolling. At 360 px wide, allow vertical scrolling, wrap controls and prevent page-level horizontal overflow. All actions must work by keyboard. Label graph controls, provide a text edge list and ordered step transcript, keep visible focus, and support enlarged text. Reduced-motion mode starts paused on algorithm selection and uses immediate state changes. Announce manual steps and the final result to assistive technology without flooding announcements during playback.

### Phone and iPad behavior

Size layouts by available CSS width so iPad Split View adapts during resizing. Below 700 px, stack compact input, drawing, playback and working data in that order. Use Code/Input/Output tabs and a full-screen replay dialog. From 700–1023 px, give the graph the full row, use an expandable state panel below it, and keep the editor full width with tabbed input/output. Use a near-full-screen replay sheet. At 1024 px and above, use the desktop split panes. Preserve draft, selection, graph coordinates and playback position when resizing or rotating.

Provide 44 × 44 CSS px touch targets, labeled zoom and Fit actions, and accessible tap equivalents for hover details. Let code scroll within its editor. Use the visible viewport and safe-area insets so the software keyboard leaves the caret, Run and dialog dismissal reachable. Test at phone widths 360 and 390 px, iPad portrait 768 and 820 px, landscape 1024 and 1180 px and narrow Split View. Confirm the seven default nodes fit on entry and labels and playback controls remain legible.

## 3. Graph input contract

The first nonblank line contains two integers, vertex count n and edge count m. Each subsequent nonblank line is one edge, written as u v or u v w according to weight mode. Accept spaces, tabs, blank lines and either newline convention. Input order determines adjacency order. For undirected edges, append to both endpoints’ adjacency lists as each input row is read. Vertex labels must be contiguous in the chosen base, including isolated vertices.

**Visualizer limits** are 1–30 vertices and 0–60 edge rows, inclusive. These are readability limits. Every built-in Graphs preset and every algorithm’s default worked example uses exactly seven vertices labeled 1 through 7. Use the same fixture in its editorial and preloaded playground. Custom input retains its actual vertex count. Weights are integers from −1,000,000 through 1,000,000. Allow parallel edges and self-loops, give each input row a stable edge ID, and render distinct arcs or loops. An undirected self-loop counts as one input edge. Track predecessor edge IDs wherever results highlight a particular parallel edge.

Reject malformed integers, incorrect arity, invalid endpoints, mismatched counts and out-of-range values. Report the line, the problem and a concrete correction where possible. Editing pauses playback and marks the input as unapplied. Apply commits text and graph settings atomically, rebuilds the layout and resets playback to step zero. Invalid drafts retain the previous drawing with a “Showing last applied graph” label. Disable playback and algorithm changes until Apply succeeds or Discard restores the applied input. Treat changes to direction, base and weighting as draft interpretation settings. Never silently renumber endpoints or invent weights.

**Default input** places 1 above 2 and 3, the branches reconnect at 4, and two routes from 4 meet again at 7. Place 5 and 6 side by side below 4 and 7 underneath them.

```text
7 8
1 2
1 3
2 4
3 4
4 5
4 6
5 7
6 7
```

Use these preset edges in the listed order. A pair denotes endpoints and a triple adds weight. Include all seven vertices even if a label has no incident edges.

| Default for | Mode | Input edges | Decision to watch |
|---|---|---|---|
| DFS and BFS | Undirected | Branching traversal above | Compare parents and the order in which 6 and 7 appear. |
| Components | Undirected | (1,2), (2,3), (3,1), (4,5), (5,6) | Two connected groups and isolated vertex 7 give three components. |
| Kahn | Directed | (1,3), (2,3), (2,4), (3,5), (4,5), (5,6), (5,7) | Vertex 5 waits for both prerequisites. Cyclic variant adds (6,5), leaving 7 blocked downstream. |
| Dijkstra | Directed, weighted | (1,2,8), (1,3,2), (3,2,1), (2,4,2), (3,5,6), (4,6,1), (5,6,3), (6,7,2) | The first route to 2 costs 8. A later route costs 3 and lowers the eventual cost to 7 to 8. |
| 0–1 BFS | Directed, weighted | (1,2,1), (1,3,0), (3,2,0), (2,4,1), (3,5,1), (5,6,0), (4,6,1), (6,7,0) | The zero-cost detour improves vertex 2 before its original entry is processed. |
| Bipartite check | Undirected | (1,2), (1,3), (2,4), (3,4), (5,6) | Opposite colors propagate across each component. Vertex 7 is isolated. |
| Floyd–Warshall | Undirected, weighted | (1,2,5), (1,3,12), (2,3,3), (3,4,1), (4,5,6), (5,6,2) | Allowing vertex 2 improves the cost from 1 to 3 from 12 to 8. |
| Kruskal | Undirected, weighted | (1,2,1), (2,3,2), (1,3,3), (3,4,4), (4,5,1), (5,6,2), (4,6,3), (6,7,5) | Two edges of weight 3 close cycles. The final tree costs 15. |

Loading a preset applies its graph and settings together. For an incompatible algorithm selection, keep the graph visible, explain the failed precondition and offer **Load example and play**. For a compatible selection, preserve the input, layout and valid parameters. Sources default to the smallest vertex, optional targets to “All reachable”, and invalidated choices revert to those defaults.

## 4. Algorithm catalog and trace specification

Group DFS, BFS, components and bipartite check under Traversal, topological sort under Ordering, Dijkstra, 0–1 BFS and Floyd–Warshall under Shortest paths, and Kruskal under Spanning trees. Show the familiar algorithm names in the selector.

| Algorithm | Inputs and applicability | Required visual decisions and output | Reference complexity |
|---|---|---|---|
| DFS | Source, optional target. Either direction. Weights ignored. | Use explicit frames containing a vertex and next-neighbor index to match recursive adjacency order. Show enter, inspect, skip visited, descend and backtrack. Display the active call path. Finish with discovery order or the first DFS path to target. | O(V+E) time |
| BFS | Source, optional target. Either direction. Counts hops even on weighted graphs. | Mark visited on enqueue. Show queue front, dequeue, edge inspection, discovery, parent assignment and skipped rediscovery. Show hop distances or a minimum-hop path. | O(V+E) time |
| Connected components | Undirected. No parameters. | Scan vertices by ascending label. Start BFS at each unseen vertex. Show the current component spreading, retain earlier component labels and count isolates. Output groups and count. | O(V+E) time |
| Topological sort (Kahn) | Directed. No parameters. Cyclic input is a valid teaching case. | Display indegrees and a FIFO queue initialized with zero-indegree vertices in ascending order. Emit a vertex, decrement each outgoing neighbor, enqueue at zero. Output one valid order. If processing stalls early, show the partial order and residual vertices. Explain that the residual graph contains a cycle and may include downstream vertices. | O(V+E) time |
| Dijkstra | Source, optional target. Either direction. Requires nonnegative weights. Unweighted edges cost 1. | Show min-heap entries, tentative distances, extract, relax, unsuccessful relaxation, stale-entry skip and finalization. Keep both old and improved entries visible until popped. Output minimum costs or one minimum-cost path. | O((V+E) log(E+2)) time with a lazy binary heap |
| 0–1 BFS | Source, optional target. Every edge cost must be 0 or 1. Unweighted edges cost 1. | Show deque ends. On strict improvement, push a cost-0 edge’s endpoint to the front or a cost-1 edge’s endpoint to the back. Store insertion distance and skip stale entries. Show distances and one minimum-cost path when requested. | O(V+E) time |
| Bipartite check | Undirected. No parameters. | Color each component, including isolates. Show forced opposite colors and highlight the first conflict. | O(V+E) time |
| Floyd–Warshall | Either direction. Nonnegative weights in this lesson. No parameters. | Show the distance matrix and the changes after each intermediate vertex. Keep the cheapest parallel edge and display infinity for unreachable pairs. | O(V³) time |
| Kruskal | Undirected. No source. Unweighted edges cost 1. | Show edges sorted by (weight, input row), current disjoint-set groups, accepted merges and skipped same-group edges. Output chosen edges, total weight and component count. Label disconnected results “minimum spanning forest”. Negative weights are valid. | O(V+E log(E+2)) time |

**Trace conventions.** DFS stops at target entry, BFS at target dequeue, and weighted shortest-path algorithms at the first non-stale target extraction. Source equal to target yields a single-vertex path and zero hops or cost. Exhausting the frontier without reaching the target yields “Unreachable”. Use infinity for unknown distances. Only strict improvements replace shortest-path parents. Break equal Dijkstra heap priorities by vertex label. DFS paths make no minimum-length guarantee. Every shortest-path result labels its unit as hops or cost. All three language implementations must honor these conventions.

## 5. Playback contract

Generate a deterministic ordered trace from the applied graph, algorithm and parameters. Each step identifies the event, relevant vertex and edge IDs, updated working data and explanation. Drawing, transcript, data panel and result must always describe the same step. Keep algorithm logic independent of rendering and wall-clock timers.

- Support Play/Pause, Back, Next, a labeled step slider, Restart and speeds 0.5×, 1×, 2× and 4×. Start at 700 ms per event at 1×. Manual navigation pauses. Restart returns to step zero paused. Play after completion replays from zero.
- Valid parameter changes reset and replay on the same drawing. Cancel obsolete timers on edits, algorithm changes or navigation. Seeking backward restores queue order, parents, distances and edge styles exactly.
- Group simultaneous consequences into one event when they describe one decision. For example, a successful BFS discovery colors the node, assigns its parent and appends it to the queue in the same step. Show the inspected edge even when the algorithm skips it.
- Example caption for the default BFS run: “3 inspects 4. Vertex 4 is already in the queue, so its parent stays 2.” Highlight edge 3–4 and leave the queue unchanged.

## 6. Algorithm editorial

**Read editorial** opens a large, scrollable dialog for the selected algorithm. Pause playback, preserve the step, move focus into the dialog, support Escape and a labeled Close button, then restore focus to the opener. On mobile use a full-height sheet. Closing leaves playback paused.

Each editorial must cover the question answered, accepted graph types, parameters, intuition, step-by-step procedure, a short correctness explanation, time and auxiliary space with data-structure assumptions, a worked example, and one common CP mistake. Use “vertex” and “edge” consistently and define technical terms on first use. The worked example must identify its input and expected answer. Include a **View this step** action for at least one decision in the current run. It closes the dialog and seeks to that event paused. For a graph that fails preconditions, explain the issue and link to the compatible preset instead. Examples should teach a distinction specific to the algorithm, such as discovery versus finalization for Dijkstra.

## 7. Secondary coding playground

Open a dedicated view with an original split-pane layout. Desktop shows problem notes and input on the left, editable code on the right, and output beneath. Mobile uses Code, Input and Output tabs. Back to visualizer restores the graph, parameters, camera and paused step. Opening Playground must never start a compilation.

- Provide complete C++17, Java 17 and Python 3 reference programs for every catalog algorithm. Default to C++ on first use and remember the last selected language locally. Java entry class is Main. Programs read standard input and print a deterministic result. Preload the current graph and parameter values.
- Standard input uses the graph editor format followed by one parameter line containing source and, when selected, target. Omit that line for algorithms without parameters. Generate explicit direction, weight mode and label-base constants in the starter code and display these settings beside stdin. Include the exact input/output contract and an example in the notes.
- Reference stdout uses labeled lines. Traversals print discovery order, BFS and weighted shortest paths print distances in ascending vertex order (INF for unreachable), and target mode prints the requested path or Unreachable plus hops or cost when applicable. Early-stop target runs omit incomplete distance tables. Components print one group per line in discovery order. Kahn prints order and completion status. Kruskal prints chosen edge rows in acceptance order and total cost. Keep formatting identical across languages.
- Keep code and stdin drafts per language and starter input for the session. Opening Playground from the visualizer carries over the latest applied graph and parameters. Confirm before resetting a starter and its input. The main Graphs page retains its reference playback. The Playground owns the replay produced by the edited program.
- **Run** executes the selected language. Show queued, compiling where applicable, running, finished, compile error, runtime error, timeout and unavailable states. Separate stdout, stderr and compiler diagnostics. Allow cancellation and ignore late results from superseded runs.
### Static hosting and local execution

Deploy one static build to GitHub Pages under the repository path. Use base-relative asset and worker URLs and hash routes that survive a direct visit or refresh. The browser compiles or interprets the learner’s edited source, supplies stdin, captures stdout, stderr and trace events, and drives replay. Source and stdin stay on the device. This deployment requires only static file requests.

Render the initial graph first, then warm the pinned C++ toolchain during idle time. Warm Java or Python when the learner selects that language. With Data Saver enabled, defer all toolchain loading until Run or Run & Visualize. Reuse the pending load when a run starts and cache runtime assets where supported. Execute off the UI thread. Cancel and timeout must terminate the active job, including a tight loop. Bound output and trace buffers, keep drafts on failure, and provide a retry action.

Candidate toolchains are Pyodide for Python, WebAssembly Clang/LLD with libc++ for C++17, and a browser Java source compiler plus JVM for Java (evaluate Ristretto’s playground). Verify Java 17 source and library coverage, including collections and stdin. Verify redistribution terms, compressed asset sizes, site footprint and Pages bandwidth budget before selecting builds. Prefer a single-threaded compiler path capable of consuming preloaded stdin on standard Pages hosting. Validate the actual published project URL before promising browser support.

### Playground replay popup

Place **Run** and **Run & Visualize** beside the editor. Run updates the output pane. Run & Visualize snapshots the current code, language, stdin and graph settings, starts the instrumented execution, and opens a large in-app dialog over the Playground. Show execution status immediately. When events arrive and execution finishes, present the replay paused at step zero. Use the existing graph renderer, transcript and playback controls. On phones the dialog fills the screen.

Ship instrumented starters in all three languages. Trace calls record ordered graph decisions and relevant working-data changes during execution. Keep trace data separate from ordinary program output. Draw the graph from that run’s input. For an empty trace, explain how to add a trace call. For a failed run, show diagnostics and allow playback of the valid recorded prefix. Offer **Compare with reference** inside the dialog for compatible input. Replay the built-in algorithm on the same graph and parameters, highlight the first differing algorithm decision, and show each result separately. Different valid traversal orders can yield the same answer.

Provide a visible **Back to code** action and Escape support. Keep keyboard focus within the open dialog and return it to the opener on dismissal. Closing pauses playback and preserves the editor cursor, scroll, code, stdin, output and replay position. **View last replay** reopens the captured run without executing again, even if the draft has since changed. Closing during compilation returns to the editor while execution status and Cancel remain available there.

## 8. Release acceptance checks

| Scenario | Pass condition |
|---|---|
| Built-in examples | Enumerate every preset, including the cyclic variant and incompatible-input fallback. Each loads seven labeled vertices. Its editorial and fresh playground agree with the visualizer input. |
| First visit | Default text and drawing agree on seven vertices and eight edges. DFS is ready at step zero with source 1. No empty field blocks playback. |
| Switch DFS to BFS | Same graph positions. BFS autoplays, discovers 1,2,3,4,5,6,7 and reports hop distances 0,1,1,2,3,3,4. DFS on the same input discovers 1,2,4,3,5,7,6. |
| DFS versus BFS target | With target 3, DFS returns 1–2–4–3 and BFS returns 1–3. Each stops at its specified event. |
| Boundary input | Accept 1 vertex with zero edges, 30 vertices, and 60 edge rows. Reject 31 vertices, 61 edge rows, bad labels and missing rows with actionable errors. An invalid draft preserves the applied graph. |
| Cycle and isolate | Kahn on edges 1→2, 2→1, 2→3 with isolate 4 emits 4 and reports a cycle. Undirected components on edges 1–2 with isolate 3 returns two components. |
| Weighted decisions | On directed edges 1→2 (1), 1→3 (0), 3→2 (0), both weighted shortest-path tools return cost 0 to vertex 2 via 3. Dijkstra rejects a negative edge. 0–1 BFS rejects weight 2. |
| Forest and parallel edges | For three vertices, parallel edges 1–2 of weights 5 and 2 and an isolated 3, Kruskal selects only the weight-2 edge, reports cost 2 and two components. |
| Replay fidelity | Pause after a skip, step backward then forward, and compare the entire drawing and state panel. Open the editorial and playground and return to the same paused step. |
| Playground popup | Reverse the DFS starter’s neighbor order on the default graph. Run & Visualize opens over the editor and shows 1→3 as the first inspected edge. Compare shows 1→2 for the reference. Close and reopen the replay at the same step without rerunning. Verify the editor cursor and the main Graphs playback are preserved. |
| Static deployment | From the published repository subpath, refresh the Playground directly, cold-load each toolchain and execute an edited starter. Verify no code or input leaves the device. Record download size, cold and warm run times, cancellation and trace replay on desktop, Android Chrome and physical iPhone/iPad Safari. |
| Code parity | Run each of the 27 graph starters on its canonical fixture. Compare parsed output with the visualizer result. Also cover source equals target, unreachable targets, 0-based input and ties. A user edit that changes stdout appears after Run. |
| Accessibility and layout | Complete the default journey using keyboard alone and again at 360 px width. In reduced-motion mode, algorithm selection is paused. Every highlighted decision has a readable textual equivalent. |

## 9. Delivery order

1. Deliver graph input, rendering, deterministic playback, DFS, BFS, components and Kahn, with editorials and fixture checks.
2. Add Dijkstra, 0–1 BFS and Kruskal, weighted and multigraph fixtures, and their editorials.
3. Connect the playground, verify all three languages, and exercise compilation errors, cancellation and runtime download failures before declaring Graphs complete.

### Planned subject areas

| Subject | Start here | Build toward |
|---|---|---|
| Trees | Root an undirected tree. Trace parent, depth, preorder, postorder, and subtree sizes. | Diameter, ancestor queries with binary lifting, then subtree DP once the learner understands postorder. |
| Sequences & Lists | Show index changes in arrays and strings with prefix sums, two pointers, and sliding windows. | Singly linked list pointer changes, stack and monotonic stack, FIFO queue, deque, and binary heap operations behind a priority queue. |
| Dynamic Programming | Follow factorial's call stack, compare Fibonacci recursion and memoization, then count routes through a grid. | Teach tabulation and extend to one-dimensional DP, minimum-cost paths, knapsack, and subsequences. See the [DP proposal](#11-proposed-dynamic-programming-section). |

## 10. Proposed advanced feature · Break the claim

Offer an optional challenge from the visualizer after a worked example. The learner gets a plausible algorithmic claim and a working seven-vertex graph. Their task is to change one edge, predict which decision will fail, and replay the evidence. This practices constructing counterexamples, a skill competitors use to test a greedy idea before coding it.

**First challenge:** “With nonnegative weights, Dijkstra can stop as soon as it discovers the target.” Use the directed Dijkstra preset with source 1 and target 2, starting with the weight of (1,2) set to 3. Both early-discovery and reference runs currently return cost 3. Ask the learner to edit one weight to a nonnegative integer so the two answers differ. Accept any valid one-weight edit that produces a cost mismatch.

**Reveal:** For example, changing (1,2) from 3 to 8 makes the shortcut return 8 on discovery. Freeze that trace and advance the reference run on the same drawing: it extracts 3 at cost 2, improves 2 to cost 3 via 1→3→2, then extracts 2. Show both paths and costs. The distinction to explain is when a tentative distance becomes final. If the costs still agree, show the observed tie or agreement and allow another edit. An equal-cost alternative path alone does not refute a minimum-cost claim.

Run both traces locally on an isolated copy of the preset. Let the learner predict before revealing, step through the first consequential difference and reset the challenge. Keep the deliberately flawed rule labeled throughout. Returning to the visualizer restores the prior graph and paused step. This is a proposal for a pilot after reference playback is working.


## 11. Proposed Dynamic Programming section

Factorial and Fibonacci form the first interactive preview. Climbing Stairs and Frog 1 extend it with counting and minimum-cost jumps. Grid paths and the other contest lessons remain planned. The lessons teach learners to define a subproblem in words, spot repeated work, and derive an evaluation order. The same worked example should carry from the explanation to the visualizer and code. Every lesson should explain why the recurrence is correct, what each state means, and where its time and space costs come from.

### Lesson progression

| Lesson | Question the learner answers | What to visualize |
|---|---|---|
| Factorial | What is on the stack while waiting for `factorial(n-1)`? When does multiplication occur? | Start at `5!`. Show one call per level down to `0! = 1`, then return values 1, 1, 2, 6, 24, and 120. The chain makes `n+1` calls and has no overlapping subproblems. Recursion takes O(n) time and O(n) stack space under the usual unit-cost arithmetic model. An iterative loop uses O(1) auxiliary space. |
| Fibonacci | Why does a short recursive program make so many calls? What happens if siblings share results? | Start with `F(8)`, where `F(0)=0` and `F(1)=1`. Highlight every occurrence of the same argument, then replay with a memo table. Add tabulation as the third view and show which two earlier states each entry reads. |
| Grid paths | How many routes reach the bottom-right if every move is right or down? | Start with an open 5×5 grid and 70 routes. Follow the final move backward to derive the recurrence, then show the same dependencies in a recursive call tree, a memo cache, and a table. Add obstacles as a second example to make zero-path states visible. |

### Featured interaction · Collapse repeated calls

Use three linked views of one run. The **call tree** shows each invocation, the **state panel** groups calls by their argument, and the **stack or table** shows what is pending and what is already known. Select `F(4)` to highlight all its occurrences. Then switch on memoization and step to the first later call that reuses its value. Visually stop that branch at the cache hit and show the fetched result. A separate counter can show how many calls the skipped subtree would have used in the naive run.

Keep the same input and recurrence when switching between **Recursion**, **Memoization**, and **Tabulation**. Let learners make a prediction before revealing the next event. Show individual computations, waiting calls, completed values, and cache hits with labels as well as colors. Provide a step transcript and a compact current-stack view on phones, with the tree in a bounded scrollable region.

Explain the counters before showing the speedup. For naive Fibonacci, the number of calls obeys `T(n) = 1 + T(n−1) + T(n−2)` with one call at either base case. This is exponential, about Θ(φⁿ), where φ ≈ 1.618. O(2ⁿ) is a useful upper bound because each call branches at most twice. For `F(8)`, the naive run makes 67 calls while there are only nine distinct states. With base cases cached too, memoization makes 15 calls, computes nine states, and hits the cache six times. Both memoization and tabulation take Θ(n) time. Memoization uses Θ(n) memo and stack space. Tabulation initially keeps the whole table, then a follow-up shows the two-value, O(1)-space version and explains why it works.

### From the grid problem to a recurrence

1. **Name the state.** Let `ways[r][c]` count all valid routes from the top-left to cell `(r,c)`.
2. **Look at the final move.** Every route entering a cell came from above or from the left. These two groups are disjoint because their final moves differ.
3. **Write the recurrence and boundary conditions.** Add the counts from above and left. Use zero outside the grid or on a blocked cell. An open start has one way, the empty path. A blocked start or destination yields zero.
4. **Choose an order.** The memoized version starts at the destination and asks for its predecessors. Tabulation can fill row by row because the cells above and to the left already have answers. Highlight those exact cells before revealing a new value.
5. **Count the work.** Memoization computes at most `R × C` states. Tabulation visits all `R × C` cells. Each state reads at most two predecessors, so worst-case time is O(RC) in both versions. The memo table uses O(RC) space and its stack reaches O(R+C) depth. Start tabulation with a full table, then show the optional one-row O(C)-space version.

Teach why a memo entry of zero still means **computed**. Mark unseen cells explicitly. Include one-cell, one-row, blocked-start, blocked-destination, and disconnected grids. On the full 5×5 grid, use the table to verify 70 routes and optionally check the result by choosing four down moves among eight moves. In the contest version, the grid has walls and the answer is modulo `10⁹ + 7`. This is a natural link back to the modular arithmetic lesson. [AtCoder Grid 1](https://atcoder.jp/contests/dp/tasks/dp_h)

### Visual editorial format

Each editorial opens with a contest-style prompt, a concrete input, and a small state to predict. Place the explanation alongside the visualizer. Interactive prompts such as **Why can I read this cell?** and **Show the first wrong update** jump to a specific event and highlight the exact values used.

Use the same example throughout. Derive the state in words, write the base cases and transitions, explain why the transition covers every choice, and step through the update order. Finish by reconstructing a solution when relevant and counting states, work per state, and auxiliary space. After the worked run, let learners change one rule and predict which part of the recurrence must change. Include a practice problem and runnable C++17, Java 17, and Python 3 examples for each full lesson.

### Knapsack · Follow each table read

Start with capacity 5 and three items with (weight, value) pairs (2, 3), (3, 4), and (4, 5). Ask whether taking the most valuable item is optimal. Taking the first two items gives value 7. Define `best[i][c]` as the maximum value using the first `i` items with capacity at most `c`.

- **Show the two choices.** Clicking a table cell highlights the skip value `best[i−1][c]` and the take value `value[i] + best[i−1][c−weight[i]]` when the item fits. The take branch reads the previous item row because using the current item consumes it. Trace backward through the full table to highlight the items selected.
- **Compress two rows into one.** Display the full table beside the compressed array. Label each cell with the item row that last wrote it. Run the same item update with both capacity scan directions. The learner can see which version of each predecessor the code reads.
- **Find the first double use.** With a single item of weight 2 and value 3, and capacity 4, the correct 0/1 answer is 3. A left-to-right scan updates capacity 2 to 3, then reads that new value at capacity 4 and produces 6. Pause on that read and highlight the two uses of the same item. Scan right to left to recover the previous-row value. Then switch the problem to unlimited copies and show why left to right becomes valid.
- **Explain the cost.** Both versions take O(nW) time. The full table takes O(nW) space and the compressed array takes O(W). Use the full table for the initial reconstruction lesson. [AtCoder Knapsack 1](https://atcoder.jp/contests/dp/tasks/dp_d)

### Coin change · Change the question on the same input

Keep denominations `[1, 3, 4]` and target `6` across three modes. Let learners tap a transition to see the exact coin sequence or multiset it represents. Show explicit outcomes at amount zero and for unreachable amounts.

| Mode | Result | What the visualizer reveals |
|---|---|---|
| Fewest coins | 2 | A largest-first choice gives `4 + 1 + 1`. The DP tries possible last coins and finds `3 + 3`. Step through `minCoins[s] = min(1 + minCoins[s−coin])`. Start with zero coins for amount zero and infinity for unreachable amounts. |
| Count ordered sequences | 9 | Iterate amounts on the outside and group each contribution by its last coin. For example, `4 + 1 + 1`, `1 + 4 + 1`, and `1 + 1 + 4` contribute separately. |
| Count unordered combinations | 4 | Iterate denominations on the outside and amounts upward. Each pass permits a new denomination, so all three arrangements of `4 + 1 + 1` represent one combination. Switch loop order to see where the additional ordered sequences enter the count. |

In both counting modes, `ways[0] = 1` represents the empty choice. Show how a recurrence can look identical in one-dimensional code while the loop order changes what each cell means. Derive the unordered version from a two-dimensional state that tracks the allowed denominations before compressing it. Compare unreachable target 3 with coins `[2, 4]` and check that both counting modes return zero, while the minimization mode reports unreachable. [CSES Minimizing Coins](https://cses.fi/problemset/task/1634/), [CSES Coin Combinations I](https://cses.fi/problemset/task/1635/), [CSES Coin Combinations II](https://cses.fi/problemset/task/1636/)

### Further contest lessons

| Problem | Concept | Visual editorial prompt |
|---|---|---|
| Frog jumps | One-dimensional minimum cost | Compare the two allowed predecessors. Change the maximum jump distance and watch the number of choices per state grow. [AtCoder Frog 1](https://atcoder.jp/contests/dp/tasks/dp_a) |
| Minimum-cost grid path | Change the objective while keeping the grid dependencies | Change a cell cost and trace when the best predecessor changes. Reconstruct the winning path from the recorded decisions. |
| Subset Sum and Equal Partition | Boolean reachability and reduction | Mark amounts reachable after each new item, then trace the exact subset that reaches half the total. Connect the one-use rule to knapsack. |
| Longest Increasing Subsequence | Define a state by its ending index | Click an index to reveal earlier values it can extend. Reconstruct a subsequence, then compare with the faster tails method after the basic DP is understood. |
| Longest Common Subsequence | Work with two prefixes and reconstruct a result | Step through a matching pair, a mismatch, and a tie. Trace separate table paths to see how multiple correct answers can have the same length. [AtCoder LCS](https://atcoder.jp/contests/dp/tasks/dp_f) |
| Edit Distance | Minimize the cost of a sequence of edits | Highlight which predecessor represents insertion, deletion, or replacement, then replay an optimal edit script. |
| Weighted Interval Scheduling | Find a compatible predecessor | Select an interval on a timeline to highlight the latest compatible finish and compare taking the interval with skipping it. |

### Browser implementation and verification

- Store lesson descriptions, default inputs, and runnable examples separately from the calculation modules. Generate deterministic call, return, memo read/write, and table update events in plain JavaScript. Render the tree and table from these events. Reuse playback controls where their semantics fit.
- Start with Fibonacci `n=8`, allow at most `n=12` in the full naive tree, and cap the naive grid view to at most 5×5. Allow up to 12×12 in optimized grid views. Label these as visualization limits and use exact integer results within the proposed bounds. Count larger naive runs by recurrence only if a later lesson adds a count-only mode.
- Test that all three methods agree on outputs, memoized states are computed at most once, and table reads only touch completed dependencies. Check Fibonacci call and hit counts, the 5×5 result, obstacle cases, invalid input, playback reset, and keyboard operation at phone and desktop widths.
- Deliver factorial and Fibonacci first with the shared comparison interaction. Add grid paths once the call-tree and cache views read clearly. Add Knapsack and Coin Change next. Reuse their table inspection and counterexample controls for the further contest lessons.
