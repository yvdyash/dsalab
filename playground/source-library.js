import { dpLanguages } from "../dp/examples.js";
import { lessons } from "../dp/lessons.js?v=2";
import { mathExamples, mathFilename } from "./math-examples.js?v=2";
import { catalog } from "../algorithms/index.js";
import { parseGraph } from "../graph/input.js";
import { presets } from "../graph/presets.js";

const languages = {
  cpp: { label: "C++17", extensions: ["cpp", "cc", "cxx"] },
  java: { label: "Java 17", extensions: ["java"] },
  python: { label: "Python 3", extensions: ["py"] },
};

export const localFileTypes = Object.values(languages)
  .flatMap(({ extensions }) => extensions.map((extension) => "." + extension))
  .join(",");

export function starterFilename(language, algorithm) {
  return language === "java"
    ? "Main.java"
    : algorithm + "." + languages[language].extensions[0];
}

export function starterContext(algo) {
  const preset = presets[catalog[algo][3]];
  return {
    algo,
    graph: parseGraph(preset.text, preset),
    source: preset.base,
    target: null,
  };
}

export function showLibrary(dialog, language, choose) {
  dialog.querySelector("h2").textContent =
    languages[language].label + " starter files";
  const body = dialog.querySelector(".source-library");
  body.replaceChildren();
  const groups = new Map();
  const graphEntries = Object.entries(catalog).map(([id, [name, category]]) => [
    id,
    name,
    "Graphs · " + category,
    starterFilename(language, id),
  ]);
  const mathEntries = Object.entries(mathExamples).map(([id, { label }]) => [
    id,
    label,
    "Math Concepts · Modular Arithmetic",
    mathFilename(language),
  ]);
  const dpEntries = Object.entries(lessons).map(([id, { title }]) => [
    "dp-" + id,
    title,
    "Dynamic Programming",
    dpLanguages[language].filename,
  ]);
  for (const [id, name, category, file] of [
    ...graphEntries,
    ...mathEntries,
    ...dpEntries,
  ]) {
    if (!groups.has(category)) {
      const section = document.createElement("section");
      const title = document.createElement("h3");
      title.textContent = category;
      section.append(title);
      groups.set(category, section);
      body.append(section);
    }
    const button = document.createElement("button");
    const filename = document.createElement("small");
    filename.textContent = file;
    button.append(name, filename);
    button.onclick = () => {
      dialog.close();
      choose(id);
    };
    groups.get(category).append(button);
  }
  dialog.showModal();
}

export async function readLocalSource(file) {
  const extension = file.name.split(".").pop().toLowerCase();
  const language = Object.keys(languages).find((key) =>
    languages[key].extensions.includes(extension),
  );
  if (!language)
    throw Error(
      "Choose a C++ (.cpp, .cc, .cxx), Java (.java), or Python (.py) source file.",
    );
  if (file.size > 512 * 1024)
    throw Error("Choose a source file of 512 KB or less.");
  const code = await file.text();
  if (code.includes("\0")) throw Error("Choose a plain-text source file.");
  return { language, code, filename: file.name, stdin: "" };
}
