export const mathExamples = {
  "inverse-prime": {
    label: "Known prime",
    description: "Divide by 2 modulo 1,000,000,007",
    input: "2 1000000007 1",
  },
  "inverse-composite": {
    label: "Composite modulus",
    description: "Divide by 5 modulo 12",
    input: "5 12 7",
  },
  "inverse-none": {
    label: "No inverse",
    description: "Try dividing by 2 modulo 6",
    input: "2 6 4",
  },
};

export function hasMathExample(id) {
  return Object.hasOwn(mathExamples, id);
}

export const mathFilename = (language) =>
  ({ cpp: "inverse.cpp", java: "Main.java", python: "inverse.py" })[language];

export async function loadMathExample(id, language) {
  const { label, input } = mathExamples[id];
  const filename = mathFilename(language);
  const response = await fetch(
    new URL("../starters/math/" + filename, import.meta.url),
  );
  if (!response.ok) throw Error("Could not load the modular inverse example.");
  return {
    title: "Modular inverse · " + label,
    filename,
    code: await response.text(),
    stdin: input + "\n",
    format:
      "Enter a m numerator. The program finds the inverse of a modulo m and uses it to divide numerator by a. Choose 2 ≤ m ≤ 1,000,000,007.",
  };
}
