import { dpLanguages, dpPlaygroundLink, loadDpExample } from "./examples.js";

export function mountCodeDialog(host, id, lesson, appliedInput) {
  const dialog = document.createElement("dialog");
  dialog.className = "dp-code-dialog";
  dialog.setAttribute("aria-label", lesson.title + " code");
  dialog.innerHTML = `
    <div class="dialog-bar"><h2>${lesson.title} code</h2><button type="button" autofocus>Close</button></div>
    <div class="dp-code-body">
      <p>${id === "factorial" ? "This example uses a single running product." : "This example fills the table from the base cases upward."}</p>
      <label>Language <select>${Object.entries(dpLanguages)
        .map(([key, { label }]) => `<option value="${key}">${label}</option>`)
        .join("")}</select></label>
      <p role="status"></p>
      <pre tabindex="0" aria-label="Source code"><code></code></pre>
      <a class="learn-action">Open in Playground</a>
    </div>`;
  host.append(dialog);
  const language = dialog.querySelector("select");
  const code = dialog.querySelector("code");
  const status = dialog.querySelector('[role="status"]');
  const link = dialog.querySelector("a");
  language.value = "python";
  let revision = 0;
  async function render() {
    const current = ++revision;
    const selected = language.value;
    link.href = dpPlaygroundLink(id, selected, appliedInput());
    code.textContent = "";
    status.textContent = "Loading code…";
    try {
      const example = await loadDpExample(id, selected);
      if (current !== revision) return;
      code.textContent = example.code;
      status.textContent = "";
    } catch (error) {
      if (current === revision) status.textContent = error.message;
    }
  }
  language.onchange = render;
  const close = () => dialog.close();
  dialog.querySelector("button").onclick = close;
  link.onclick = close;
  return {
    open() {
      dialog.showModal();
      render();
    },
    close,
  };
}
