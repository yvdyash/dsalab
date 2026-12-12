import { mountDpOverview } from "./overview.js?v=3";
import { lessons } from "./lessons.js?v=3";
import { mountLesson } from "./view.js?v=5";

const lessonLinks = Object.entries(lessons)
  .map(([id, { title }]) => `<a href="#dp/${id}">${title}</a>`)
  .join("");

export function mountDp(host) {
  document.querySelector("#dpDrawerTopics").innerHTML = lessonLinks;
  const mounted = new Map();
  host.innerHTML = `
    <div data-overview></div>
    <nav class="dp-nav" aria-label="Dynamic Programming lessons" hidden>${lessonLinks}</nav>`;
  const overview = host.querySelector("[data-overview]");
  const navigation = host.querySelector(".dp-nav");
  mountDpOverview(overview, lessons);
  let active;
  return {
    leave() {
      active?.pause();
    },
    show(id) {
      active?.pause();
      const lesson = Object.hasOwn(lessons, id) ? lessons[id] : null;
      overview.hidden = !!lesson;
      navigation.hidden = !lesson;
      for (const link of navigation.querySelectorAll("a")) {
        if (lesson && link.hash === "#dp/" + id)
          link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      }
      if (lesson && !mounted.has(id)) {
        const region = document.createElement("section");
        host.append(region);
        mounted.set(id, { region, ...mountLesson(region, id, lesson) });
      }
      for (const [key, { region }] of mounted)
        region.hidden = !lesson || key !== id;
      active = lesson ? mounted.get(id) : null;
      active?.refresh();
      return lesson ? { id, title: lesson.title } : null;
    },
  };
}
