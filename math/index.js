import { modularView } from "./modular-view.js?v=11";
import { gameView } from "./game-view.js?v=3";

const tools = {
  modular: {
    title: "Modular Arithmetic",
    description:
      "Understand why contests use remainders, visualize division, and run inverse examples in C++, Java, or Python.",
    mount: modularView,
  },
  games: {
    title: "Game Theory",
    description:
      "Play a subtraction game, then step through the dynamic programming table that predicts the winner.",
    mount: gameView,
  },
};

export function mathWorkbench(host) {
  const mounted = new Map();
  let active;
  const entries = Object.entries(tools);
  const topicLinks = entries
    .map(
      ([id, { title }]) =>
        `<a href="#math/${id}" data-tool="${id}">${title}</a>`,
    )
    .join("");
  const drawer = document.querySelector("#mathDrawerTopics");
  drawer.innerHTML = topicLinks;
  host.innerHTML = `
    <section class="learning-intro" id="mathHeading"><h1>Math Concepts</h1><p>Look up the math behind competitive programming. Start with the core rules, open the reasoning when you need it, then try an example.</p></section>
    <nav class="math-nav" aria-label="Math topics">${topicLinks}</nav>
    <section id="mathIntro" class="topic-grid">
      ${entries
        .map(
          ([id, { title, description }]) =>
            `<article class="learn-card"><h2>${title}</h2><p>${description}</p><a href="#math/${id}">Open ${title}</a></article>`,
        )
        .join("")}
    </section>`;
  function leave() {
    mounted.get(active)?.controller?.pause();
  }
  function show(id) {
    leave();
    active = Object.hasOwn(tools, id) ? id : null;
    host.querySelector("#mathIntro").hidden = !!active;
    host.querySelector("#mathHeading").hidden = !!active;
    for (const link of host.querySelectorAll("[data-tool]")) {
      if (link.dataset.tool === active)
        link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    if (active && !mounted.has(active)) {
      const region = document.createElement("section");
      region.className = "math-tool";
      host.append(region);
      mounted.set(active, { region, controller: tools[active].mount(region) });
    }
    for (const [key, { region, controller }] of mounted) {
      region.hidden = key !== active;
      if (!region.hidden) controller?.resume();
    }
    return active ? { id: active, title: tools[active].title } : null;
  }
  return { show, leave };
}
