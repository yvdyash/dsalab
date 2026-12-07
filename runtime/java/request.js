// The browser JVM starts with an empty stdin. Initialize Main's input before its static fields run.
export function javaRequest(source, stdin) {
  // Preserve character offsets while ignoring apparent declarations in comments and literals.
  const declarations = source.replace(
    /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"""[\s\S]*?"""|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,
    (text) => " ".repeat(text.length),
  );
  const main = /\bclass\s+Main\b[^{}]*\{/.exec(declarations);
  if (!main)
    throw Error("Provide a class named Main with a public static main method.");
  const bytes = new TextEncoder().encode(stdin);
  const chunks = [];
  for (let offset = 0; offset < bytes.length; offset += 4096) {
    const part = bytes.subarray(offset, offset + 4096);
    chunks.push('"' + btoa(String.fromCharCode(...part)) + '"');
  }
  const initializer = `static {
    java.io.ByteArrayOutputStream input = new java.io.ByteArrayOutputStream();
    for (String part : new String[]{${chunks.join(",")}}) {
      byte[] bytes = java.util.Base64.getDecoder().decode(part);
      input.write(bytes, 0, bytes.length);
    }
    System.setIn(new java.io.ByteArrayInputStream(input.toByteArray()));
  }`.replace(/\s*\n\s*/g, " ");
  const index = main.index + main[0].length;
  return {
    id: 1,
    action: "run",
    language: "java",
    javaVersion: 17,
    className: "Main",
    source: source.slice(0, index) + initializer + source.slice(index),
  };
}
