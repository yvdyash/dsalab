export function attachCamera(host, svg, layout) {
  let scale = 1,
    dx = 0,
    dy = 0,
    drag = null;
  function camera() {
    const w = layout.width / scale,
      h = layout.height / scale;
    svg.setAttribute(
      "viewBox",
      [(layout.width - w) / 2 + dx, (layout.height - h) / 2 + dy, w, h].join(
        " ",
      ),
    );
  }
  const buttons = host.querySelectorAll(".zoom button");
  buttons[0].onclick = () => {
    scale = Math.max(0.4, scale / 1.25);
    camera();
  };
  buttons[1].onclick = () => {
    scale = Math.min(5, scale * 1.25);
    camera();
  };
  buttons[2].onclick = () => {
    scale = 1;
    dx = dy = 0;
    camera();
  };
  svg.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY];
    svg.setPointerCapture(e.pointerId);
  };
  svg.onpointermove = (e) => {
    if (!drag) return;
    const units = 1 / svg.getScreenCTM().a;
    dx += (drag[0] - e.clientX) * units;
    dy += (drag[1] - e.clientY) * units;
    drag = [e.clientX, e.clientY];
    camera();
  };
  svg.onpointerup = svg.onpointercancel = () => {
    drag = null;
  };
  camera();
}
