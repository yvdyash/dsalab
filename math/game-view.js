import { subtractionTable } from "./subtraction.js";
import { gameAnalysis } from "./game-analysis.js";

export function gameView(host) {
  host.innerHTML = `
    <header class="learning-intro"><h1>Game Theory</h1><p>Use dynamic programming to decide which player can force a win.</p></header>
    <h2>Subtraction game</h2><p>The starting example uses 9 stones and allows moves of 1 or 3. In a contest game problem, you have to predict the winner if both players choose their best moves. Try one round, then see how dynamic programming replaces guessing with a table of winning and losing positions.</p>
    <div class="math-grid">
      <form class="math-card">
        <h3>Game rules</h3>
        <p>Take an allowed number of stones on your turn. A player with no legal move loses.</p>
        <div class="math-fields"><label>Starting stones<input name="pile" type="number" min="0" max="60" value="9" required></label><label>Allowed moves<input name="moves" value="1, 3" required></label></div>
        <p>Choose 0–60 stones and enter up to 8 distinct moves separated by commas.</p>
        <div class="math-actions"><button class="primary">New round</button><button type="button" class="game-reset">Reset example</button></div>
        <p role="alert" class="math-error"></p>
      </form>
      <section class="math-card">
        <h3>Play the computer</h3>
        <div class="stone-pile" aria-hidden="true"></div>
        <p class="game-turn math-result" role="status"></p>
        <div class="math-actions game-moves" aria-label="Legal moves"></div>
        <ol class="move-history" aria-label="Move history"></ol>
      </section>
    </div>
    <section class="math-card math-explanation">
      <h3>Winning and losing states</h3>
      <p>Try changing the default moves from 1 and 3 to 1, 2, and 3. Before starting a new round, predict how adding 2 changes the result for a pile of two stones.</p>
      <button type="button" class="reveal-strategy" aria-expanded="false" aria-controls="game-analysis">Reveal strategy</button>
      <div class="game-analysis" id="game-analysis" hidden>
        <p>W means winning, L means losing. An asterisk marks a result that changed since the last round.</p>
        <div class="math-actions"><button type="button" class="state-back">Previous state</button><button type="button" class="state-next">Next state</button></div>
        <div class="game-states"></div><p class="state-caption" role="status"></p>
        <h3>Why it works</h3>
        <p>Any pile with no legal move is losing, including zero stones. For each pile, check the smaller piles one legal move away. A move to any losing pile makes the current pile winning. If every move gives the next player a winning pile, the current player loses.</p>
        <p>With moves 1 and 3, every move flips parity and the even piles lose. Adding move 2 makes pile 2 winning immediately.</p>
      </div>
      <h3>Apply it to Stick Game</h3><p>CSES gives you one set of allowed moves and asks for a W or L for every starting pile from 1 to <code>n</code>. Fill the same table once from 0 through <code>n</code>, then print its results in order. With <code>k</code> allowed moves, this takes O(nk) time and O(n) space.</p><p><a href="https://cses.fi/problemset/task/1729/">Read Stick Game on CSES</a></p>
    </section>`;
  const form = host.querySelector("form");
  const pileInput = form.elements.namedItem("pile"),
    movesInput = form.elements.namedItem("moves");
  const controls = host.querySelector(".game-moves");
  const history = host.querySelector(".move-history");
  const analysis = gameAnalysis(host);
  let table = [],
    stones = 0,
    turn = "You",
    timer;
  function render() {
    const row = table[stones];
    host.querySelector(".stone-pile").innerHTML = "<span></span>".repeat(
      stones,
    );
    host.querySelector(".game-turn").textContent = row.options.length
      ? `${stones} stones left · ${turn === "You" ? "Your move" : "Computer’s move"}`
      : `${stones} stones left · ${turn === "You" ? "Computer wins" : "You win"}`;
    const oldMoves = [...controls.children].map((button) =>
      Number(button.dataset.take),
    );
    if (
      JSON.stringify(oldMoves) !==
      JSON.stringify(row.options.map((option) => option.move))
    ) {
      controls.replaceChildren(
        ...row.options.map(({ move }) => {
          const button = document.createElement("button");
          button.textContent = "Take " + move;
          button.dataset.take = move;
          button.onclick = () => play(move);
          return button;
        }),
      );
    }
    for (const button of controls.children) button.disabled = turn !== "You";
  }
  function apply() {
    try {
      const start = pileInput.valueAsNumber;
      const moves = movesInput.value
        .trim()
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(Number);
      const valid = subtractionTable(start, moves);
      clearTimeout(timer);
      table = valid;
      stones = start;
      turn = "You";
      history.replaceChildren();
      host.querySelector(".math-error").textContent = "";
      analysis.update(table);
      render();
    } catch (error) {
      host.querySelector(".math-error").textContent = error.message;
    }
  }
  function schedule() {
    clearTimeout(timer);
    if (turn === "Computer" && table[stones]?.options.length)
      timer = setTimeout(() => play(table[stones].best), 350);
  }
  function play(move) {
    if (!table[stones].options.some((option) => option.move === move)) return;
    stones -= move;
    const item = document.createElement("li");
    item.textContent = `${turn === "You" ? "You took" : "Computer took"} ${move}, leaving ${stones}.`;
    history.append(item);
    turn = turn === "You" ? "Computer" : "You";
    render();
    schedule();
  }
  form.onsubmit = (event) => {
    event.preventDefault();
    apply();
  };
  host.querySelector(".game-reset").onclick = () => {
    pileInput.value = 9;
    movesInput.value = "1, 3";
    apply();
  };
  apply();
  return {
    pause() {
      clearTimeout(timer);
    },
    resume: schedule,
  };
}
