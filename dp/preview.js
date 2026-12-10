const scenes = [
  {
    name: "Recursive calls",
    caption:
      "Both branches ask for F(2). Each F(2) makes its own calls to F(1) and F(0).",
  },
  {
    name: "Memoization",
    caption:
      "The left branch saves F(2) = 1. The right branch returns 1 from the cache, so its two child calls disappear.",
  },
  {
    name: "Tabulation",
    caption:
      "Fill the values in order. When writing F(4), the answers for F(2) and F(3) are already in the table.",
  },
];

const callTree = (memoized) => `
  <div class="dp-mini-tree" aria-hidden="true">
    <div class="dp-mini-node">F(4)</div>
    <div class="dp-mini-branches">
      <div class="dp-mini-branch">
        <div class="dp-mini-node">F(3)</div>
        <div class="dp-mini-branches">
          <div class="dp-mini-branch">
            <div class="dp-mini-node dp-mini-repeat">F(2)<small>${memoized ? "Save 1" : "Compute"}</small></div>
            <div class="dp-mini-children"><span>F(1)</span><span>F(0)</span></div>
          </div>
          <div class="dp-mini-branch"><div class="dp-mini-node ${memoized ? "dp-mini-hit" : ""}">F(1)${memoized ? "<small>Cache hit</small>" : ""}</div></div>
        </div>
      </div>
      <div class="dp-mini-branch">
        <div class="dp-mini-node ${memoized ? "dp-mini-hit" : "dp-mini-repeat"}">F(2)<small>${memoized ? "Cache hit" : "Compute again"}</small></div>
        ${
          memoized
            ? '<div class="dp-mini-return">↳ Return 1</div>'
            : '<div class="dp-mini-children"><span>F(1)</span><span>F(0)</span></div>'
        }
      </div>
    </div>
  </div>`;

const table = () => `<div class="dp-mini-table" aria-hidden="true">
  ${[0, 1, 1, 2, 3]
    .map(
      (value, index) => `
    <div style="--dp-cell-order: ${index}"><span>F(${index})</span><strong>${value}</strong></div>`,
    )
    .join("")}
</div>`;

export function mountFibonacciPreview(host) {
  host.innerHTML = `<figure class="dp-preview" aria-labelledby="dp-preview-title">
    <h2 id="dp-preview-title">Follow F(4)</h2>
    <div class="dp-methods dp-preview-modes" role="group" aria-label="Fibonacci walkthrough">
      ${scenes.map(({ name }, index) => `<button type="button" data-scene="${index}">${name}</button>`).join("")}
    </div>
    <div class="dp-preview-diagram"></div>
    <figcaption role="status"></figcaption>
  </figure>`;
  const buttons = host.querySelectorAll("[data-scene]");
  const diagram = host.querySelector(".dp-preview-diagram");
  const caption = host.querySelector("figcaption");
  function show(index) {
    for (const button of buttons) {
      button.setAttribute(
        "aria-pressed",
        Number(button.dataset.scene) === index,
      );
    }
    diagram.innerHTML = index === 2 ? table() : callTree(index === 1);
    caption.textContent = scenes[index].caption;
  }
  buttons.forEach((button) => {
    button.onclick = () => show(Number(button.dataset.scene));
  });
  show(0);
}
