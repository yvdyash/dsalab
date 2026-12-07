const paths = {
  network:
    '<path d="m5 16 6-11 8 10-14 1 8 4 6-5"/><g fill="currentColor"><circle cx="5" cy="16" r="2.4"/><circle cx="11" cy="5" r="2.4"/><circle cx="19" cy="15" r="2.4"/><circle cx="13" cy="20" r="1.6"/></g>',
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-3 18"/>',
  book: '<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
  sliders:
    '<path d="M3 6h18M3 12h18M3 18h18"/><path stroke-width="4" d="M8 4v4m8 2v4m-7 2v4"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  activity: '<path d="M2 12h5l3-8 4 16 3-8h5"/>',
  play: '<path fill="currentColor" stroke="none" d="m7 4 13 8-13 8z"/>',
  pause: '<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  prev: '<path d="M5 5v14m13-14L8 12l10 7z"/>',
  next: '<path d="M19 5v14M6 5l10 7-10 7z"/>',
  restart: '<path d="M4 9a8 8 0 1 1-1 6m1-12v6h6"/>',
  fit: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
};
export function icon(name) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">' +
    paths[name] +
    "</svg>"
  );
}
export function fillIcons(root = document) {
  root
    .querySelectorAll("[data-icon]")
    .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
}
