export function mountPlayground(host) {
  host.innerHTML = `<div class="title-row"><div><h1>Playground</h1><p>Write and run C++, Java, or Python in your browser. Browse starters or open a local source file.</p><p id="pgAlgorithm"></p></div><a id="pgBack" hidden></a></div>
  <div class="pg-run pg-source-tools"><label>Language<select id="language"><option value="cpp">C++17</option><option value="java">Java 17</option><option value="python">Python 3</option></select></label><button id="browseStarters" aria-haspopup="dialog">Browse starters</button><button id="openLocal">Open local file</button><button id="resumeLocal" hidden>Resume local draft</button><input id="localSource" type="file" hidden><span id="sourceStatus" class="pg-status" role="status"></span></div>
  <div class="pg-run"><button id="run">Run</button><button class="primary" id="visualizeRun">Run &amp; Visualize</button><button id="cancelRun" hidden>Cancel</button><button id="lastReplay" hidden>View last replay</button><span class="pg-status" role="status" id="runStatus"></span><span id="runElapsed" class="pg-status" aria-hidden="true"></span><div id="runCompileProgress" class="pg-compile-progress" role="progressbar" aria-label="Java compilation" hidden></div></div>
  <div class="pg-tabs"><button data-panel="editor">Code</button><button data-panel="input">Input</button><button data-panel="output">Output</button></div>
  <div class="pg-grid"><section class="pg-panel" data-view="input"><header><h2>Standard input</h2></header><p id="pgFormat"></p><textarea id="stdin" aria-label="Program standard input" spellcheck="false"></textarea><button id="reloadStarter">Reset starter and input</button></section>
  <section class="pg-panel selected" data-view="editor"><header><h2>Source code</h2><small id="filename"></small></header><textarea id="code" aria-label="Program source code" wrap="off" spellcheck="false" autocapitalize="off"></textarea></section>
  <section class="pg-panel pg-output" data-view="output"><header><h2>Output</h2></header><pre id="stdout"></pre><pre class="diagnostic" id="stderr"></pre></section></div>
  <dialog id="starterLibrary" aria-labelledby="starterLibraryTitle"><div class="dialog-bar"><h2 id="starterLibraryTitle"></h2><button data-close="starterLibrary">Close</button></div><div class="source-library"></div></dialog>`;
  function tab(name) {
    for (const panel of host.querySelectorAll("[data-view]"))
      panel.classList.toggle("selected", panel.dataset.view === name);
    for (const button of host.querySelectorAll("[data-panel]"))
      button.setAttribute("aria-pressed", button.dataset.panel === name);
  }
  host
    .querySelectorAll("[data-panel]")
    .forEach((b) => (b.onclick = () => tab(b.dataset.panel)));
  tab("editor");
  return tab;
}
