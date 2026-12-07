export function renderResidueMap(host, mapping, selected, select) {
  const spacing = 48,
    width = mapping.length * spacing;
  const center = (i) => (i + 0.5) * spacing;
  const board = document.createElement("div");
  board.className = "residue-board";
  board.style.width = width + "px";
  const starts = mapping
    .map(
      (_, i) =>
        `<span class="${mapping[i] === selected ? "hit" : ""}">${i}</span>`,
    )
    .join("");
  const ends = mapping
    .map(
      (_, i) =>
        `<button type="button" aria-label="Result residue ${i}" aria-pressed="${i === selected}">${i}</button>`,
    )
    .join("");
  const edges = mapping
    .map(
      (target, i) =>
        `<path class="${target === selected ? "hit" : ""}" d="M${center(i)} 0 C${center(i)} 37 ${center(target)} 37 ${center(target)} 74"/>`,
    )
    .join("");
  board.innerHTML = `<div class="residue-row">${starts}</div><svg aria-hidden="true" width="${width}" height="74">${edges}</svg><div class="residue-row">${ends}</div>`;
  board
    .querySelectorAll("button")
    .forEach((button, i) => (button.onclick = () => select(i)));
  host.replaceChildren(board);
}
