export function gameAnalysis(host) {
  const panel = host.querySelector(".game-analysis");
  const toggle = host.querySelector(".reveal-strategy");
  const back = panel.querySelector(".state-back");
  const next = panel.querySelector(".state-next");
  let rows = [],
    previous = [],
    step = 0;
  function render() {
    back.disabled = step === 0;
    next.disabled = step === rows.length - 1;
    const row = rows[step];
    const buttons = rows
      .map(({ stones, winning }) => {
        const changed =
          previous[stones] && previous[stones].winning !== winning;
        return `<button type="button" data-stones="${stones}" aria-pressed="${stones === step}" class="${winning ? "winning" : "losing"}" aria-label="${stones} stones, ${winning ? "winning" : "losing"}${changed ? ", changed" : ""}">${stones}<small>${winning ? "W" : "L"}${changed ? "*" : ""}</small></button>`;
      })
      .join("");
    const grid = panel.querySelector(".game-states");
    grid.innerHTML = buttons;
    grid.querySelectorAll("button").forEach(
      (button) =>
        (button.onclick = () => {
          step = Number(button.dataset.stones);
          render();
          grid.querySelector('[aria-pressed="true"]').focus();
        }),
    );
    panel.querySelector(".state-caption").textContent = row.options.length
      ? `${step} stones is ${row.winning ? "winning" : "losing"}. ${row.options.map((option) => `Take ${option.move} → ${option.next} stones (${option.wins ? "losing" : "winning"} for the next player)`).join(". ")}.`
      : `${step} stones is losing because there are no legal moves.`;
  }
  toggle.onclick = () => {
    panel.hidden = !panel.hidden;
    toggle.textContent = panel.hidden ? "Reveal strategy" : "Hide strategy";
    toggle.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) render();
  };
  back.onclick = () => {
    step--;
    render();
  };
  next.onclick = () => {
    step++;
    render();
  };
  return {
    update(table) {
      previous = rows;
      rows = table;
      step = 0;
      if (!panel.hidden) render();
    },
  };
}
