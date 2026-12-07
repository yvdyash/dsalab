export function distanceTable(matrix, nodes) {
  const wrap = document.createElement("div");
  wrap.className = "distance-table";
  wrap.tabIndex = 0;
  wrap.setAttribute("aria-label", "Scrollable distance matrix");
  const labels = nodes.map((v) => `<th scope="col">${v}</th>`).join("");
  const rows = matrix
    .map(
      (row, i) =>
        `<tr><th scope="row">${nodes[i]}</th>${row.map((d) => `<td>${Number.isFinite(d) ? d : "∞"}</td>`).join("")}</tr>`,
    )
    .join("");
  wrap.innerHTML = `<table><caption>Distances from row to column</caption><thead><tr><th scope="col">From</th>${labels}</tr></thead><tbody>${rows}</tbody></table>`;
  return wrap;
}
