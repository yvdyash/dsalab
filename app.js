import {
  graphRoutes,
  mountSiteMenu,
  parseRoute,
  updateGraphNavigation,
} from "./ui/graph-navigation.js?v=10";
import { fillIcons } from "./ui/icons.js";
import { visualizer } from "./ui/visualizer.js?v=3";
import { playground } from "./playground/index.js?v=8";
import { warmAfterPaint } from "./runtime/index.js?v=2";
import { mountLearningPages } from "./ui/learning-pages.js?v=11";

import { mountDp } from "./dp/index.js?v=7";
import { mathWorkbench } from "./math/index.js?v=11";

const el = (id) => document.getElementById(id);
const homePreview = mountLearningPages();
mountSiteMenu();
fillIcons();
const visual = visualizer();
const editor = playground(el("codeView"), visual.get);
const math = mathWorkbench(el("mathView"));
const dp = mountDp(el("dpView"));
const pages = {
  dp: ["dpView", "Dynamic Programming"],
  math: ["mathView", "Math Concepts"],
  home: ["homeView", "Learn algorithms visually"],
  about: ["aboutView", "About DSA Lab"],
  graphs: ["guideView", "Graphs guide"],
  visualizer: ["graphView", "Graph Visualizer"],
  playground: ["codeView", "Playground"],
};
let previous;
let previousHash;
let graphReturnHash;
let homeVisited = false;
function route() {
  const hash = location.hash;
  const [page, example, fromGraphs, practice = true] = parseRoute(hash);
  if (previous === "visualizer" && page === "playground" && fromGraphs)
    graphReturnHash = previousHash;
  if (previous === "playground" && page !== previous) editor.leave();
  if (page !== "visualizer") visual.pause();
  if (page !== "home") homePreview.pause();
  if (page !== "math") math.leave();
  if (page !== "dp") dp.leave();
  for (const [name, [view]] of Object.entries(pages)) {
    el(view).hidden = name !== page;
  }

  if (page === "home" && !homeVisited) {
    homeVisited = true;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      homePreview.play();
  }
  if (page === "playground" && hash !== previousHash)
    editor.show(
      fromGraphs,
      example,
      graphReturnHash,
      new URLSearchParams(hash.split("?")[1]),
    );
  if (page === "visualizer") {
    const returning =
      previousHash === graphRoutes.graphPlayground && hash === graphReturnHash;
    visual.showExample(example, practice, returning);
    graphReturnHash = undefined;
  }
  const topic =
    page === "dp"
      ? dp.show(example)
      : page === "math"
        ? math.show(example)
        : null;
  updateGraphNavigation(
    page,
    fromGraphs,
    topic,
    fromGraphs ? graphReturnHash : undefined,
  );
  document.title = (topic?.title ?? pages[page][1]) + " · DSA Lab";
  window.scrollTo(0, 0);
  previous = page;
  previousHash = hash;
}
document
  .querySelectorAll("[data-close]")
  .forEach((b) => (b.onclick = () => el(b.dataset.close).close()));
window.addEventListener("hashchange", route);
route();
if (previous !== "math" && previous !== "dp") warmAfterPaint();
