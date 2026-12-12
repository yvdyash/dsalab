const characters = {
  stairs:
    '<i class="climber-head"></i><i class="climber-pack"></i><i class="climber-body"></i><i class="climber-legs"></i>',
  frog: '<i class="frog-feet"></i><i class="frog-body"></i><i class="frog-eyes"></i>',
};

export function mountJumpScene(host, kind) {
  const frog = kind === "frog";
  const label = frog ? "Frog pond" : "Staircase";
  host.innerHTML = `
    <div class="dp-motion-scroll" tabindex="0" aria-label="${label}">
      <div class="dp-motion-stage dp-motion-${kind}">
        <div class="dp-motion-stops"></div>
        <div class="dp-motion-actor" aria-hidden="true">${characters[kind]}</div>
      </div>
    </div>
    <p class="dp-motion-status" role="status"></p>`;

  const scroll = host.querySelector(".dp-motion-scroll");
  const stage = host.querySelector(".dp-motion-stage");
  const stops = host.querySelector(".dp-motion-stops");
  const actor = host.querySelector(".dp-motion-actor");
  const status = host.querySelector(".dp-motion-status");
  let heights, positions, tiles, motion, last, currentState;
  const name = (index) =>
    frog ? "Stone " + (index + 1) : index ? "Stair " + index : "Ground";

  function layout(input, count) {
    if (input === last) return;
    last = input;
    heights = frog ? input : null;
    const low = frog ? Math.min(...heights) : 0;
    const spread = frog ? Math.max(...heights) - low || 1 : 1;
    positions = Array.from({ length: count }, (_, index) => ({
      left: (100 * (index + 0.5)) / count,
      bottom: frog
        ? 78 + (73 * (heights[index] - low)) / spread
        : 44 + index * 12,
    }));
    stage.style.setProperty("--stops", count);
    stops.innerHTML = positions
      .map(
        ({ bottom }, index) => `
      <div class="dp-motion-stop" style="--landing: ${bottom}px">
        <div class="dp-landing-label"><strong>${name(index)}</strong>
          ${frog ? `<span>Height ${heights[index]}</span>` : ""}
          <span data-landing-value></span>
        </div>
      </div>`,
      )
      .join("");
    tiles = [...stops.children];
  }

  function stop() {
    motion?.cancel();
    motion = undefined;
  }

  function follow(index) {
    const x = (stage.clientWidth * positions[index].left) / 100;
    if (
      x < scroll.scrollLeft + 34 ||
      x > scroll.scrollLeft + scroll.clientWidth - 34
    )
      scroll.scrollLeft = x - scroll.clientWidth / 2;
  }

  function position(index) {
    const { left, bottom } = positions[index];
    actor.style.left = left + "%";
    actor.style.bottom = bottom + "px";
    follow(index);
  }

  function animate(segments, description, duration, { finish, landing }) {
    stop();
    status.textContent = description;
    if (!segments.length) {
      finish?.();
      return;
    }
    position(segments[0][0]);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      position(segments.at(-1)[1]);
      finish?.();
      return;
    }

    function hop(step) {
      const [start, destination] = segments[step];
      position(start);
      const from = positions[start];
      const to = positions[destination];
      const frames = [
        { left: from.left + "%", bottom: from.bottom + "px" },
        {
          left: (from.left + to.left) / 2 + "%",
          bottom: Math.max(from.bottom, to.bottom) + (frog ? 43 : 19) + "px",
        },
        { left: to.left + "%", bottom: to.bottom + "px" },
      ];
      const animation = actor.animate(frames, {
        duration,
        easing: "ease-in-out",
      });
      motion = animation;
      animation.onfinish = () => {
        if (motion !== animation) return;
        position(destination);
        if (landing) status.textContent = landing(step);
        motion = undefined;
        if (step + 1 < segments.length) hop(step + 1);
        else finish?.();
      };
      follow(destination);
    }
    hop(0);
  }

  return {
    stop() {
      stop();
      if (positions) position(currentState);
    },
    play(route, description, callbacks = {}) {
      animate(
        route.slice(1).map((end, index) => [route[index], end]),
        description,
        frog ? 560 : 460,
        callbacks,
      );
    },
    show({ input, target, state, path, choices, decisions, description = "" }) {
      stop();
      layout(input, target + 1);
      status.textContent = description;
      tiles.forEach((tile, index) => {
        tile.classList.toggle("is-current", index === state);
        tile.classList.toggle(
          "is-predecessor",
          choices.some(({ from }) => from === index),
        );
        tile.classList.toggle("is-route", path.includes(index));
        const value = decisions.get(index)?.value;
        tile.querySelector("[data-landing-value]").textContent =
          value === undefined
            ? ""
            : frog
              ? "Cost " + value
              : value + (value === 1 ? " way" : " ways");
      });
      currentState = state ?? 0;
      position(currentState);
    },
  };
}
