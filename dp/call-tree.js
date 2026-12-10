const columnSize = 76;
const rowSize = 64;

function layout(calls) {
  const children = calls.map(() => []);
  for (const call of calls) {
    if (call.parent !== null) children[call.parent].push(call.id);
  }
  const points = [];
  let column = 0;
  function place(id, depth) {
    const branch = children[id].map((child) => place(child, depth + 1));
    const x = branch.length
      ? (branch[0] + branch.at(-1)) / 2
      : (column++ + 0.5) * columnSize;
    points[id] = { x, y: 28 + depth * rowSize };
    return x;
  }
  place(0, 0);
  return points;
}

export function callTree(host, calls, label) {
  const points = layout(calls);
  const width = Math.max(...points.map(({ x }) => x)) + columnSize / 2;
  const height = Math.max(...points.map(({ y }) => y)) + 28;
  const paths = calls
    .filter(({ parent }) => parent !== null)
    .map(({ id, parent }) => {
      const from = points[parent];
      const to = points[id];
      return `<path d="M ${from.x} ${from.y} L ${to.x} ${to.y}"/>`;
    });
  const nodes = calls.map(({ id, state }) => {
    const { x, y } = points[id];
    return `<g transform="translate(${x} ${y})"><title>Call ${id + 1}, ${label(state)}</title><rect x="-30" y="-16" width="60" height="32" rx="8"/><text text-anchor="middle" dy=".35em">${label(state)}</text></g>`;
  });
  host.innerHTML = `<svg class="dp-tree" role="img" aria-label="Recursive call tree" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${paths.join("")}${nodes.join("")}</svg>`;
  const elements = [...host.querySelectorAll("g")];
  function follow(id) {
    const { x, y } = points[id];
    const offset =
      host.firstElementChild.getBoundingClientRect().left -
      host.getBoundingClientRect().left +
      host.scrollLeft;
    const left = x + offset;
    if (
      left < host.scrollLeft + 40 ||
      left > host.scrollLeft + host.clientWidth - 40
    )
      host.scrollLeft = left - host.clientWidth / 2;
    if (y < host.scrollTop + 20 || y > host.scrollTop + host.clientHeight - 28)
      host.scrollTop = y - host.clientHeight / 2;
  }
  let lastId;
  return (active, visited, selected) => {
    for (const { id, state } of calls) {
      const element = elements[id];
      element.dataset.status = visited.get(id)?.kind ?? "pending";
      element.classList.toggle("active", id === active);
      element.classList.toggle("selected", state === selected);
    }
    if ((active ?? 0) !== lastId) {
      lastId = active ?? 0;
      follow(lastId);
    }
  };
}
