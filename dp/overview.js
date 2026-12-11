import { mountFibonacciPreview } from "./preview.js";

export function mountDpOverview(host, lessons) {
  host.innerHTML = `
    <section class="dp-introduction">
      <header class="dp-header">
        <h1>Dynamic Programming</h1>
        <p>When different choices lead to the same smaller problem, calculate its answer once and reuse it. Fibonacci gives us a small example where you can see why this changes the amount of work.</p>
      </header>
      <div data-dp-preview></div>
    </section>
    <div class="dp-guide">
      <section aria-labelledby="dp-recursion">
        <h2 id="dp-recursion">Start with the recursive calls</h2>
        <p>What is the fifth Fibonacci term if we start counting at zero? The first two terms are <code>F(0) = 0</code> and <code>F(1) = 1</code>. Every later term adds the previous two, so <code>F(4) = F(3) + F(2)</code>. The computer pauses <code>F(4)</code> while those smaller calls return.</p>
        <p>Look at the two branches. To find <code>F(3)</code>, the left branch already calculates <code>F(2)</code>. The right branch asks for <code>F(2)</code> again. Ordinary recursion goes through its child calls a second time. Even in this small example, <strong>nine recursive calls cover just five distinct inputs</strong>.</p>
        <aside class="dp-guide-note">
          <h3>Compare with factorial</h3>
          <p><code>4!</code> asks only for <code>3!</code>, which asks for <code>2!</code>, then <code>1!</code>, then <code>0! = 1</code>. Each argument appears once. On the way back, each caller multiplies the returned value by its own argument, giving <code>1, 1, 2, 6, 24</code>. Caching won’t save work within that single calculation because every call already has a different input.</p>
        </aside>
      </section>

      <section aria-labelledby="dp-definition">
        <h2 id="dp-definition">When does dynamic programming help?</h2>
        <p><strong>Dynamic programming (DP)</strong> solves a problem using answers to smaller problems, called <strong>subproblems</strong>. An input that identifies a subproblem is its <strong>state</strong>. In Fibonacci the state is the index <code>n</code>. The <strong>transition</strong> tells us how to combine the answers for two earlier states. The first two terms are the <strong>base cases</strong> because they can be answered directly.</p>
        <p>Fibonacci has <strong>overlapping subproblems</strong>. Two different paths through the call tree arrive at the same state. Since all calls to <code>F(2)</code> ask the same question, they can share the same answer. We can use recursion plus a cache to save it on demand, or fill a table in a dependency order.</p>
      </section>

      <section aria-labelledby="dp-approaches">
        <h2 id="dp-approaches">Top-down and bottom-up on the same example</h2>
        <div class="dp-guide-approaches">
          <article>
            <h3>Top-down with memoization</h3>
            <p>Start at the answer you want, <code>F(4)</code>. Let recursion ask for the states it needs. <strong>Memoization</strong> means saving a computed answer under its state. On each call, check the cache first.</p>
            <ol>
              <li>The left branch computes <code>F(2) = 1</code> and stores it under index 2.</li>
              <li>The right branch calls <code>F(2)</code> and finds that entry. This <strong>cache hit</strong> returns 1 immediately.</li>
              <li>Combine <code>F(3) = 2</code> and <code>F(2) = 1</code> to finish <code>F(4) = 3</code>.</li>
            </ol>
            <p>Top-down visits states the requested answer actually needs. An unseen entry must be distinguishable from a stored zero, since zero can be a valid answer.</p>
          </article>
          <article>
            <h3>Bottom-up with tabulation</h3>
            <p>Start with the base cases and fill a <strong>table</strong> in an order that makes every dependency available before you read it.</p>
            <ol>
              <li>Write <code>F(0) = 0</code> and <code>F(1) = 1</code>.</li>
              <li>Fill <code>F(2) = 1</code> and <code>F(3) = 2</code> from their two predecessors.</li>
              <li>Read the finished entries for <code>F(2)</code> and <code>F(3)</code> to fill <code>F(4) = 3</code>.</li>
            </ol>
            <p>The Fibonacci table runs from left to right. On a grid the dependencies may come from above and to the left, so you can often fill it row by row.</p>
          </article>
        </div>
      </section>

      <section aria-labelledby="dp-cost">
        <h2 id="dp-cost">Count states to understand the speedup</h2>
        <p>For ordinary Fibonacci recursion, the call count follows <code>T(n) = 1 + T(n−1) + T(n−2)</code>. That grows exponentially. <code>O(2ⁿ)</code> is an upper bound because a call branches at most twice. With memoization or tabulation there are <code>n + 1</code> distinct states and each takes constant work once its dependencies are ready, so both approaches take <strong>O(n) time</strong>.</p>
        <p>Memoization uses a cache and a call stack. Tabulation can use a full table to show every state, or keep just the last two answers when all you need is the final value.</p>
        <aside class="dp-guide-note">
          <h3>Try deriving the state yourself</h3>
          <p>In a right-and-down grid, ask how many paths finish at one cell. Its last move came from above or from the left, so add the counts from those two cells. Once you can name what one state means and which earlier states it needs, you can decide how to store and evaluate those answers.</p>
        </aside>
      </section>
    </div>

    <section class="learning-section dp-guide-examples" aria-labelledby="dp-examples">
      <h2 id="dp-examples">Deep dive with visualizers</h2>
      <div class="topic-grid">
        ${["fibonacci", "factorial", "stairs", "frog-1"]
          .map(
            (id) => `
          <article class="learn-card">
            <h3>${lessons[id].title}</h3><p>${lessons[id].summary}</p>
            <a href="#dp/${id}">Start ${lessons[id].title}</a>
          </article>`,
          )
          .join("")}
      </div>
    </section>`;
  mountFibonacciPreview(host.querySelector("[data-dp-preview]"));
}
