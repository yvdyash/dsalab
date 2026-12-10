import { icon } from "./icons.js";
export function player(host, onFrame, { showLegend = true } = {}) {
  host.innerHTML = `${showLegend ? '<div class="legend"><span>Unvisited</span><span>Active</span><span>Finished</span></div>' : ""}<div class="controls"><button class="primary toggle"></button><button aria-label="Previous step">${icon("prev")}</button><button aria-label="Next step">${icon("next")}</button><button aria-label="Restart">${icon("restart")}</button><input class="progress" type="range" min="0" value="0" aria-label="Playback step"><small></small><select aria-label="Playback speed"><option>0.5×</option><option selected>1×</option><option>2×</option><option>4×</option></select></div>`;
  const [toggle, prev, next, restart] = host.querySelectorAll("button"),
    range = host.querySelector("input"),
    speed = host.querySelector("select");
  let frames = [],
    i = 0,
    timer,
    locked = false;
  function render() {
    toggle.innerHTML =
      icon(timer ? "pause" : "play") + (timer ? "Pause" : "Play");
    range.value = i;
    host.querySelector("small").textContent =
      i + " / " + Math.max(0, frames.length - 1);
    toggle.disabled = range.disabled = locked || frames.length < 2;
    prev.disabled = restart.disabled = locked || i === 0;
    next.disabled = locked || i >= frames.length - 1;
    if (frames[i]) onFrame(frames[i], i);
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    render();
  }
  function seek(value) {
    i = Math.max(0, Math.min(frames.length - 1, value));
    pause();
  }
  function play() {
    if (locked || frames.length < 2) return;
    if (i === frames.length - 1) i = 0;
    clearInterval(timer);
    timer = setInterval(
      () => {
        i++;
        if (i >= frames.length - 1) pause();
        else render();
      },
      700 / parseFloat(speed.value),
    );
    render();
  }
  toggle.onclick = () => (timer ? pause() : play());
  prev.onclick = () => seek(i - 1);
  next.onclick = () => seek(i + 1);
  restart.onclick = () => seek(0);
  range.oninput = () => seek(Number(range.value));
  speed.onchange = () => {
    if (timer) play();
  };
  return {
    pause,
    seek,
    play,
    set(items) {
      frames = items;
      range.max = Math.max(0, items.length - 1);
      i = 0;
      pause();
    },
    lock(value) {
      locked = value;
      pause();
    },
  };
}
