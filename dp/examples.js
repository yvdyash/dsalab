import { lessons } from "./lessons.js?v=2";
import { parseHeights } from "./jump-lessons.js";

export const dpLanguages = {
  cpp: { label: "C++17", filename: "main.cpp" },
  java: { label: "Java 17", filename: "Main.java" },
  python: { label: "Python 3", filename: "main.py" },
};

const formats = {
  factorial: "Enter one integer n from 0 to 20.",
  fibonacci: "Enter one zero-based index n from 0 to 92.",
  stairs: "Enter the number of stairs from 0 to 45.",
  "frog-1":
    "Enter the number of stones (2–100,000) on the first line and the space-separated heights on the second.",
};

export function hasDpExample(id) {
  return (
    typeof id === "string" &&
    id.startsWith("dp-") &&
    Object.hasOwn(lessons, id.slice(3))
  );
}

export function dpPlaygroundLink(id, language, input) {
  const params = new URLSearchParams({ lang: language, input: String(input) });
  return `#playground/dp-${id}?${params}`;
}

function exampleInput(lesson, custom) {
  if (custom === null || custom === undefined) return lesson.initial;
  if (lesson.jump === "frog") {
    try {
      return parseHeights(custom);
    } catch {
      return lesson.initial;
    }
  }
  const value = Number(custom);
  return /^\d{1,2}$/.test(custom) && value <= lesson.max
    ? value
    : lesson.initial;
}

export async function loadDpExample(id, language, custom) {
  const lesson = lessons[id];
  const input = exampleInput(lesson, custom);
  const filename = dpLanguages[language].filename;
  const response = await fetch(
    new URL(`../starters/dp/${id}/${filename}`, import.meta.url),
  );
  if (!response.ok) throw new Error("Could not load this DP starter.");
  return {
    title: lesson.title,
    filename,
    code: await response.text(),
    stdin: Array.isArray(input)
      ? `${input.length}\n${input.join(" ")}\n`
      : `${input}\n`,
    format: formats[id],
    returnHash: "#dp/" + id,
  };
}
