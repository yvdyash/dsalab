// Events represent decisions independently of their layout or playback speed.
export function dpTrace(lesson, method, n) {
  const label = (state) => lesson.label + "(" + state + ")";
  const events = [
    { kind: "ready", text: "Press Play or take one step to start." },
  ];
  const calls = [];
  function emit(kind, text, fields = {}) {
    events.push({ kind, text, ...fields });
  }

  if (method === "table") {
    const values = [];
    for (let state = 0; state <= n; state++) {
      const dependencies = lesson.dependencies(state);
      const value = lesson.combine(
        state,
        dependencies.map((index) => values[index]),
      );
      values.push(value);
      emit(
        "write",
        dependencies.length
          ? `Read ${dependencies.map((index) => label(index)).join(" and ")}. Set ${label(state)} to ${value}.`
          : `Start with the base case ${label(state)} = ${value}.`,
        { state, value, dependencies },
      );
    }
    emit("done", `${label(n)} = ${values[n]}.`, { state: n, value: values[n] });
    return { events, calls };
  }

  const cache = new Map();
  function visit(state, parent = null) {
    const id = calls.length;
    calls.push({ id, parent, state });
    emit("call", `Call ${label(state)}.`, { id, state });
    if (cache.has(state)) {
      const value = cache.get(state);
      emit(
        "hit",
        `Cache hit for ${label(state)}. Return ${value} without making child calls.`,
        {
          id,
          state,
          value,
        },
      );
      return value;
    }

    const dependencies = lesson.dependencies(state);
    const value = lesson.combine(
      state,
      dependencies.map((index) => visit(index, id)),
    );
    if (method === "memo") {
      cache.set(state, value);
      emit("write", `Save ${label(state)} = ${value} in the cache.`, {
        id,
        state,
        value,
        dependencies,
      });
    }
    emit(
      "return",
      dependencies.length
        ? `The child ${dependencies.length === 1 ? "call has" : "calls have"} returned. ${label(state)} returns ${value}.`
        : `Base case reached. ${label(state)} returns ${value}.`,
      { id, state, value },
    );
    return value;
  }

  const value = visit(n);
  emit("done", `${label(n)} = ${value}.`, { state: n, value });
  return { events, calls };
}

export function traceState(events, step) {
  const stack = [];
  const seen = new Map();
  const calls = new Map();
  const table = new Map();
  let entries = 0;
  let hits = 0;
  for (const event of events.slice(0, step + 1)) {
    const { kind, id, state, value } = event;
    if (kind === "call") {
      entries++;
      stack.push(id);
      calls.set(id, event);
      seen.set(state, (seen.get(state) ?? 0) + 1);
    }
    if (kind === "return" || kind === "hit") {
      if (kind === "hit") hits++;
      stack.pop();
      calls.set(id, event);
    }
    if (kind === "write") table.set(state, value);
  }
  return { stack, seen, calls, table, entries, hits };
}
