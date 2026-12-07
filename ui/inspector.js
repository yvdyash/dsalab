import { distanceTable } from "./distance-table.js";
function field(title, values) {
  const area = document.createElement("div");
  area.className = "state-box";
  const label = document.createElement("span");
  label.className = "eyebrow";
  label.textContent = title;
  const chips = document.createElement("div");
  chips.className = "chips";
  for (const value of values) {
    const chip = document.createElement("b");
    chip.textContent = value;
    chips.append(chip);
  }
  if (!values.length) chips.textContent = "Empty";
  area.append(label, chips);
  return area;
}
export function inspect(frame, workTitle, nodes) {
  document.querySelector("#kind").textContent = frame.kind;
  document.querySelector("#caption").textContent = frame.message;
  document
    .querySelector("#working")
    .replaceChildren(...(workTitle ? [field(workTitle, frame.work)] : []));
  const details = document.querySelector("#details");
  details.replaceChildren(
    field(
      frame.matrix ? "Allowed intermediate vertices" : "Visit order",
      frame.order,
    ),
  );
  if (frame.matrix) details.append(distanceTable(frame.matrix, nodes));
  if (Object.keys(frame.values).length)
    details.append(
      field(
        "Vertex : value",
        Object.entries(frame.values).map(([v, d]) => v + " : " + d),
      ),
    );
  if (Object.keys(frame.groups).length)
    details.append(
      field(
        "Vertex : group",
        Object.entries(frame.groups).map(([v, g]) => v + " : " + g),
      ),
    );
}
