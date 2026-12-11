import { dpLanguages, hasDpExample, loadDpExample } from "../dp/examples.js";
import { hasMathExample, loadMathExample } from "./math-examples.js?v=2";
import { graphRoutes } from "../ui/graph-navigation.js";
import { catalog, hasSource } from "../algorithms/index.js";
import { starter } from "../starters/index.js";
import { warm } from "../runtime/index.js?v=2";
import { programInput } from "./snapshot.js";
import { mountPlayground } from "./view.js?v=5";
import { replayDialog } from "./replay.js?v=3";
import { execution } from "./execution.js?v=5";
import {
  localFileTypes,
  readLocalSource,
  showLibrary,
  starterContext,
  starterFilename,
} from "./source-library.js?v=3";

export function playground(host, current) {
  const tab = mountPlayground(host);
  const el = (id) => document.getElementById(id);
  const lang = el("language"),
    code = el("code"),
    stdin = el("stdin");
  const local = el("localSource"),
    notice = el("sourceStatus");
  const drafts = new Map();
  let selection,
    active,
    busy = false,
    revision = 0;
  let graphReturnHash;
  local.accept = localFileTypes;
  try {
    lang.value = localStorage.graphworkLanguage || "cpp";
  } catch {}
  if (!lang.value) lang.value = "cpp";

  function enable() {
    el("run").disabled = busy || !active;
    const plainSource = ["math", "dp", "local"].includes(selection?.type);
    el("visualizeRun").hidden = plainSource;
    el("visualizeRun").disabled = busy || !active;
    el("reloadStarter").hidden = selection?.type === "local";
    el("resumeLocal").hidden =
      selection?.type === "local" || !drafts.has("local:" + lang.value);
    for (const control of [
      lang,
      el("browseStarters"),
      el("openLocal"),
      el("resumeLocal"),
      el("reloadStarter"),
    ]) {
      control.disabled = busy;
    }
    el("cancelRun").hidden = !busy;
  }

  function save() {
    if (!active) return;
    drafts.set(active.key, {
      ...active,
      code: code.value,
      stdin: stdin.value,
      scroll: code.scrollTop,
      caret: code.selectionStart,
    });
  }

  function setLanguage(value) {
    lang.value = value;
    try {
      localStorage.graphworkLanguage = value;
    } catch {}
    warm(value);
  }

  function showSource(draft) {
    active = draft;
    code.value = draft.code;
    stdin.value = draft.stdin;
    code.setSelectionRange(draft.caret ?? 0, draft.caret ?? 0);
    code.scrollTop = draft.scroll ?? 0;
    code.readOnly = stdin.readOnly = false;
    el("filename").textContent = draft.filename;
    const context = draft.context;
    const back = el("pgBack");
    back.hidden = !context && !draft.title;
    back.textContent = draft.returnHash
      ? "Back to " + draft.title
      : draft.title
        ? "Back to Modular Arithmetic"
        : "Back to Graph Visualizer";
    back.href =
      draft.returnHash ??
      (draft.title
        ? "#math/modular"
        : (graphReturnHash ?? graphRoutes.visualizer));
    el("pgAlgorithm").textContent = context
      ? catalog[context.algo][0]
      : (draft.title ?? "Local source file");
    el("pgFormat").textContent = context
      ? `${context.graph.directed ? "Directed" : "Undirected"} · ${context.graph.weighted ? "weighted" : "unweighted"} · ${context.graph.base}-based. Enter the graph edge list${hasSource(context.algo) ? ", then the source and optional target on the final line." : "."}`
      : (draft.format ??
        (lang.value === "java"
          ? "Enter any standard input your program expects. Name the Java entry class Main."
          : "Enter any standard input your program expects."));
    enable();
  }

  async function load(next, force = false) {
    save();
    const version = ++revision;
    selection = next;
    notice.textContent = "";
    const language = lang.value;
    const key =
      next.type === "local"
        ? "local:" + language
        : next.type === "math"
          ? `math:${next.id}:${language}`
          : next.type === "dp"
            ? JSON.stringify(["dp", next.id, language, next.input])
            : JSON.stringify([
                next.type,
                next.context.algo,
                language,
                next.context.graph.base,
                next.context.graph.directed,
                next.context.graph.weighted,
                programInput(next.context),
              ]);
    const cached = force ? null : drafts.get(key);
    if (cached) {
      showSource(cached);
      return;
    }
    if (next.type === "local") {
      showSource({
        key,
        filename: starterFilename(language, "main"),
        code: "",
        stdin: "",
      });
      return;
    }
    active = null;
    code.readOnly = stdin.readOnly = true;
    enable();
    const { context } = next;
    notice.textContent = "Loading starter…";
    try {
      if (next.type === "math" || next.type === "dp") {
        const example =
          next.type === "dp"
            ? await loadDpExample(next.id, language, next.input)
            : await loadMathExample(next.id, language);
        if (version !== revision) return;
        showSource({ key, ...example });
        notice.textContent = "";
        return;
      }
      const source = await starter(language, context.algo, context.graph);
      if (version !== revision) return;
      showSource({
        key,
        context,
        filename: starterFilename(language, context.algo),
        code: source,
        stdin: programInput(context),
      });
      notice.textContent = "";
    } catch (error) {
      if (version === revision) notice.textContent = error.message;
    }
  }

  const linkedSelection = () => ({ type: "graph", context: current() });
  const runner = execution(
    {
      status: el("runStatus"),
      elapsed: el("runElapsed"),
      compileProgress: el("runCompileProgress"),
      out: el("stdout"),
      err: el("stderr"),
      last: el("lastReplay"),
      busy(value) {
        busy = value;
        enable();
      },
    },
    replayDialog(),
  );
  function run(visualize) {
    if (!active) return;
    if (!visualize) tab("output");
    runner.start({
      language: lang.value,
      source: code.value,
      stdin: stdin.value,
      context: active.context,
      visualize,
    });
  }
  el("run").onclick = () => run(false);
  el("visualizeRun").onclick = () => run(true);
  el("cancelRun").onclick = el("cancelReplayRun").onclick = runner.cancel;
  el("lastReplay").onclick = runner.reopen;
  el("reloadStarter").onclick = () => {
    if (confirm("Reset this starter’s code and input to their initial values?"))
      load(selection, true);
  };
  el("browseStarters").onclick = () =>
    showLibrary(el("starterLibrary"), lang.value, (id) => {
      tab("editor");
      load(
        hasMathExample(id)
          ? { type: "math", id }
          : hasDpExample(id)
            ? { type: "dp", id: id.slice(3), input: null }
            : { type: "starter", context: starterContext(id) },
      );
    });
  el("resumeLocal").onclick = () => {
    tab("editor");
    load({ type: "local" });
  };
  el("openLocal").onclick = () => local.click();
  local.onchange = async () => {
    const file = local.files[0];
    local.value = "";
    if (!file) return;
    const started = revision;
    try {
      const draft = await readLocalSource(file);
      if (revision !== started || busy || host.hidden) return;
      save();
      const key = "local:" + draft.language;
      if (
        drafts.get(key)?.code &&
        !confirm("Replace the current local-file draft for this language?")
      )
        return;
      drafts.set(key, { ...draft, key });
      selection = { type: "local" };
      setLanguage(draft.language);
      ++revision;
      showSource(drafts.get(key));
      notice.textContent = "Opened " + draft.filename;
      tab("editor");
    } catch (error) {
      if (revision === started) notice.textContent = error.message;
    }
  };
  lang.onchange = () => {
    setLanguage(lang.value);
    load(selection ?? linkedSelection());
  };
  return {
    show(fromGraphs, example, returnHash, options) {
      graphReturnHash = fromGraphs ? returnHash : undefined;
      if (hasDpExample(example)) {
        if (busy) runner.cancel();
        const language = options.get("lang");
        if (Object.hasOwn(dpLanguages, language)) setLanguage(language);
        tab("editor");
        load({ type: "dp", id: example.slice(3), input: options.get("input") });
      } else if (hasMathExample(example)) {
        if (busy) runner.cancel();
        tab("editor");
        load({ type: "math", id: example });
      } else if (!busy) {
        load(fromGraphs ? linkedSelection() : (selection ?? linkedSelection()));
      }
    },
    leave: save,
  };
}
