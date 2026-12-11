export const graphRoutes = {
  home: "#home",
  about: "#about",
  math: "#math",
  dp: "#dp",
  graphs: "#graphs",
  visualizer: "#graphs/visualizer",
  playground: "#playground",
  graphPlayground: "#graphs/visualizer/playground",
};

const labels = {
  home: "DSA Lab",
  about: "About DSA Lab",
  math: "Math Concepts",
  dp: "Dynamic Programming",
  graphs: "Graphs",
  visualizer: "Graph Visualizer",
  playground: "Playground",
};

export function parseRoute(hash) {
  const [topic, child, leaf, sample] = hash.slice(1).split("?")[0].split("/");
  if (topic === "math" || topic === "dp") return [topic, child];
  if (topic === "graphwork") return ["visualizer", child];
  if (topic === "playground") return [topic, child];
  if (topic === "about") return [topic];
  if (topic !== "graphs") return ["home"];
  if (!["visualizer", "graphwork"].includes(child)) return ["graphs"];
  if (leaf === "example") return ["visualizer", sample, true, false];
  return leaf === "playground"
    ? ["playground", undefined, true]
    : ["visualizer", leaf, true];
}

export function mountSiteMenu() {
  const menu = document.querySelector("#siteMenu");
  document.querySelector("#openSiteMenu").onclick = () => menu.showModal();
  document.querySelector("#closeSiteMenu").onclick = () => menu.close();
  menu.querySelector("nav").addEventListener("click", (event) => {
    if (event.target.closest("a")) menu.close();
  });
  menu.addEventListener("click", (event) => {
    if (
      event.target === menu &&
      event.clientX > menu.getBoundingClientRect().right
    )
      menu.close();
  });
}

export function updateGraphNavigation(page, fromGraphs, topic, returnHash) {
  const breadcrumb = document.querySelector("#breadcrumb");
  const subnav = document.querySelector("#graphSubnav");
  const inGraphs = page === "graphs" || page === "visualizer" || !!fromGraphs;
  const currentPage =
    topic || (fromGraphs && page === "playground") ? null : page;
  for (const [id, key, active] of [
    ["navGuide", "graphs", inGraphs],
    ["navMath", "math", page === "math"],
    ["navPlayground", "playground", page === "playground"],
  ]) {
    const link = document.getElementById(id);
    link.classList.toggle(
      "active",
      active && (key !== "graphs" || page !== "playground"),
    );
    if (key === currentPage) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  for (const link of document.querySelectorAll(
    "#siteMenu [data-destination]",
  )) {
    if (link.dataset.destination === currentPage)
      link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  for (const link of document.querySelectorAll(
    "#mathDrawerTopics [data-tool], #dpDrawerTopics a",
  )) {
    if (topic && link.hash === graphRoutes[page] + "/" + topic.id)
      link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (inGraphs) document.querySelector("#graphsMenu").open = true;
  if (page === "math") document.querySelector("#mathMenu").open = true;
  if (page === "dp") document.querySelector("#dpMenu").open = true;
  breadcrumb.hidden = page === "home";
  subnav.hidden = !inGraphs;
  if (page === "home") return;

  const path = ["home"];
  if (inGraphs) path.push("graphs");
  if (page === "visualizer" || (fromGraphs && page === "playground"))
    path.push("visualizer");
  if (["playground", "about", "math", "dp"].includes(page)) path.push(page);
  breadcrumb.innerHTML = path
    .map((key) => {
      const href =
        fromGraphs && key === "playground"
          ? graphRoutes.graphPlayground
          : graphRoutes[key];
      return `<a href="${href}"${key === page && !topic ? ' aria-current="page"' : ""}>${labels[key]}</a>`;
    })
    .join('<span aria-hidden="true">/</span>');
  const currentLink = breadcrumb.querySelector('[aria-current="page"]');
  if (currentLink && location.hash)
    currentLink.setAttribute("href", location.hash);
  if (returnHash)
    breadcrumb
      .querySelector(`a[href="${graphRoutes.visualizer}"]`)
      ?.setAttribute("href", returnHash);
  if (topic)
    breadcrumb.insertAdjacentHTML(
      "beforeend",
      `<span aria-hidden="true">/</span><a href="${graphRoutes[page]}/${topic.id}" aria-current="page">${topic.title}</a>`,
    );
  for (const link of subnav.querySelectorAll("a")) {
    if (link.dataset.page === page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}
