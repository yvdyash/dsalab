export function edgeMarkup(edge, frame, graph, layout, key) {
  const { u, v, w, id } = edge,
    a = layout.points[u],
    b = layout.points[v];
  const peers = graph.edges.filter(
    (e) => (e.u === u && e.v === v) || (e.u === v && e.v === u),
  );
  const lane = peers.indexOf(edge) - (peers.length - 1) / 2;
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const bend = lane * 42 * (u > v ? -1 : 1);
  let x = (a.x + b.x) / 2 - ((b.y - a.y) * bend) / len,
    y = (a.y + b.y) / 2 + ((b.x - a.x) * bend) / len;
  const tip = Math.hypot(b.x - x, b.y - y) || 1;
  let path = `M ${a.x} ${a.y} Q ${x} ${y} ${b.x - ((b.x - x) * 21) / tip} ${b.y - ((b.y - y) * 21) / tip}`;
  if (u === v) {
    const r = 32 + peers.indexOf(edge) * 12;
    path = `M ${a.x - 15} ${a.y - 9} c ${-r} ${-r * 1.6} ${r * 2} ${-r * 1.6} 30 0`;
    y = a.y - r - 8;
  } else {
    x = (a.x + b.x + 2 * x) / 4;
    y = (a.y + b.y + 2 * y) / 4 - 6;
  }
  const active = frame.edge === id || frame.marked?.includes(id);
  return (
    `<path d="${path}" fill="none" stroke="${active ? "#097459" : "#849e8e"}" stroke-width="${active ? 4 : 2.2}" ${graph.directed ? 'marker-end="url(#' + key + ')"' : ""}/>` +
    (graph.weighted
      ? `<text x="${x}" y="${y}" text-anchor="middle" font-size="14" font-family="monospace" stroke="#f1f6f1" stroke-width="5" paint-order="stroke">${w}</text>`
      : "")
  );
}
