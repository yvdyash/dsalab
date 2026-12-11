import { catalog } from "../algorithms/index.js";
import { problems, problemUrl } from "../content/problems.js";
import { mountHomePreview } from "./home-preview.js";

export function mountLearningPages() {
  document.querySelector("#homeView").innerHTML = `
    <section class="learning-hero">
      <div><span class="eyebrow">Data structures &amp; algorithms</span>
      <h1>See how algorithms solve problems.</h1>
      <p>Step through an algorithm, understand why it works, then apply it to a real competitive programming problem.</p>
      <div class="learning-actions">
        <a class="learn-action" href="#graphs">Explore Graphs</a>
        <a class="learn-action" href="#math">Explore Math Concepts</a>
      </div></div>
      <section class="home-preview" aria-labelledby="homePreviewTitle">
        <h2 id="homePreviewTitle">Live preview · Breadth-first search</h2>
        <div class="hero-graph canvas"></div>
        <div class="preview-player"></div>
        <p class="preview-caption"></p>
        <a href="#graphs/visualizer/example/bfs">Open the full BFS visualizer</a>
      </section>
    </section>
    <section class="learning-section"><h2>Choose a topic</h2>
      <div class="topic-grid">
        <div class="learn-card"><h3>Graphs</h3><p>Explore connections, find shortest routes and reason about dependencies.</p><a href="#graphs">Read the Graphs guide</a></div>
        <div class="learn-card"><h3>Math Concepts</h3><p>See when modular division works and trace the winning moves in a subtraction game.</p><a href="#math">Explore Math Concepts</a></div>
        <div class="learn-card"><h3>Dynamic Programming</h3><p>Trace Fibonacci and Factorial, then count stair routes and find the cheapest frog jumps.</p><a href="#dp">Explore Dynamic Programming</a></div>
        <div class="learn-card"><h3>Playground</h3><p>Run C++, Java, or Python in your browser. Load a starter or open a local source file.</p><a href="#playground">Open the Playground</a></div>
      </div>
    </section>
    <section class="learning-section"><h2>On the roadmap</h2>
      <div class="topic-grid">
        <article class="learn-card"><h3>Trees</h3><p>Root a tree, trace its traversals, and see how information moves between parents and children.</p></article>
        <article class="learn-card"><h3>Sequences &amp; Lists</h3><p>Explore arrays, strings, linked lists, stacks, queues, deques, and priority queues.</p></article>
        <article class="learn-card"><h3>More Dynamic Programming lessons</h3><p>Count grid paths, investigate the order of updates in knapsack, and compare coin change problems.</p></article>
      </div>
    </section>
    <section class="learning-section"><h2>From trace to contest</h2><p>Predict the next step. Inspect the stack, queue or distances when your prediction differs. Then open a linked contest problem and adapt the editable starter to its input and output.</p></section>`;

  document.querySelector("#guideView").innerHTML = `
    <section class="learning-intro"><h1>Graphs</h1>
    <p>A graph models relationships. The objects are <strong>vertices</strong>. The connections between them are <strong>edges</strong>. Cities can be vertices, roads can be edges, and travel times can be weights.</p></section>
    <section class="topic-grid graph-basics" aria-label="Graph basics">
      <div class="learn-card"><h2>Direction</h2><p>An undirected road works both ways. A directed edge points from one vertex to another, like a one-way road or a prerequisite.</p></div>
      <div class="learn-card"><h2>Weight</h2><p>With unit costs, BFS minimizes hops. With nonnegative travel costs, Dijkstra minimizes the sum of the weights.</p></div>
      <div class="learn-card"><h2>Paths and cycles</h2><p>A path follows edges between vertices. A cycle returns to its start. A DAG is a directed graph without a directed cycle.</p></div>
    </section>
    <section class="learning-section workspace-intro">
      <div><h2>From guide to code</h2><ol class="learning-flow"><li><strong>Graphs guide</strong> — Learn the concepts and choose a practice problem.</li><li><strong>Graph Visualizer</strong> — Step through an algorithm on a graph and read the editorial.</li><li><strong>Playground</strong> — Open it from the visualizer to carry over the algorithm and its applied inputs.</li></ol><p>The Graph Visualizer accepts your own edge list with up to 30 vertices and 60 edges. The default is a seven-vertex DFS example.</p><h3>How code stores a graph</h3><p>An <strong>adjacency list</strong> is a list of lists: <code>adj[u]</code> stores the neighbors of vertex <code>u</code>. For an undirected edge <code>1 2</code>, add 2 to <code>adj[1]</code> and 1 to <code>adj[2]</code>. For a weighted edge, store <code>(neighbor, weight)</code> in each relevant list. BFS and DFS use these lists to scan neighbors. Kruskal sorts a flat edge list, and Floyd–Warshall uses a distance matrix.</p><p>The Graph Visualizer runs the built-in reference implementation. In the Playground, <strong>Run &amp; Visualize</strong> replays trace events emitted by your edited graph code.</p></div>
      <aside><h3>Read an edge list</h3><pre>7 2\n1 2\n2 3</pre><p>Seven vertices, two edges. Vertices 4 through 7 are isolated. Add a third number per edge in weighted mode.</p></aside>
      <a class="learn-action" href="#graphs/visualizer">Open Graph Visualizer</a>
    </section>
    <section class="learning-section" id="practice"><h2>Practice on CSES and LeetCode</h2><p>Read the full problem on the judge’s site. Each visual example loads a small teaching graph. Use the approach notes to adapt the algorithm to the judge’s input and output.</p>
      <div class="practice-grid">${Object.entries(problems)
        .map(
          ([key, [name, id, prompt, approach]]) =>
            `<article class="learn-card"><span class="eyebrow">${catalog[key][0]}</span><h3><a href="${problemUrl(id)}" target="_blank" rel="noopener">${name}</a></h3><p>${prompt}</p><details><summary>How to approach it</summary><p>${approach}</p></details><a href="#graphs/visualizer/${key}">Open visual example</a></article>`,
        )
        .join("")}</div>
    </section>`;
  return mountHomePreview(document.querySelector(".home-preview"));
}
