(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const X0 = 90;
  const Y0 = 40;
  const SIZE = 400;
  const COLORS = ["#b8642a", "#7a5aa6", "#c2413a", "#2f6d73", "#3d7a4f", "#a06b2a", "#5c6b8a"];

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const template = `
    <div class="cs-app">
      <div class="cs-stage">
        <svg id="cs-svg" class="cs-svg" viewBox="0 0 560 480" role="img"
          aria-label="把大正方形分成面积为 1 的立方、2 的立方直到 n 的立方的 L 形"></svg>
      </div>
      <div class="cs-controls">
        <label>n
          <input id="cs-n" type="range" min="1" max="7" step="1" value="5">
          <output id="cs-n-out">5</output>
        </label>
      </div>
      <p class="cs-readout" id="cs-readout" aria-live="polite"></p>
      <div class="cs-presets" role="group" aria-label="示例">
        <button type="button" data-n="3">n = 3</button>
        <button type="button" data-n="5">n = 5</button>
        <button type="button" data-n="7">n = 7</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#cs-svg");
    const nInput = root.querySelector("#cs-n");
    const nOut = root.querySelector("#cs-n-out");

    const update = () => {
      const n = Number.parseInt(nInput.value, 10) || 1;
      nInput.value = String(n);
      nOut.textContent = String(n);

      while (svg.firstChild) {
        svg.removeChild(svg.firstChild);
      }

      const T = (n * (n + 1)) / 2;
      const scale = SIZE / T;

      for (let k = n; k >= 1; k -= 1) {
        const Tk = (k * (k + 1)) / 2;
        const Tprev = ((k - 1) * k) / 2;
        const outer = Tk * scale;
        const inner = Tprev * scale;
        const strip = outer - inner;
        const x = X0;
        const y = Y0;
        const d = `M ${x} ${y} H ${x + outer} V ${y + outer} H ${x} V ${y + inner} H ${x + inner} V ${y} Z`;

        const layer = make("path", {
          d,
          class: "cs-layer",
          fill: COLORS[(k - 1) % COLORS.length],
          "fill-opacity": "0.34",
          stroke: COLORS[(k - 1) % COLORS.length],
          "stroke-width": "1.5",
        });
        svg.appendChild(layer);

        if (strip >= 18) {
          const label = make("text", {
            x: x + outer - strip / 2,
            y: y + outer / 2 + 4,
            class: "cs-layer-label",
            "text-anchor": "middle",
          });
          label.textContent = `${k}³`;
          svg.appendChild(label);
        }
      }

      svg.appendChild(make("rect", {
        x: X0,
        y: Y0,
        width: SIZE,
        height: SIZE,
        class: "cs-border",
      }));

      root.querySelector("#cs-readout").textContent =
        `1³ + 2³ + … + ${n}³ = ${T * T}；` +
        `(1 + 2 + … + ${n})² = ${T}² = ${T * T}。`;
    };

    nInput.addEventListener("input", update);
    nInput.addEventListener("change", update);
    root.querySelectorAll("[data-n]").forEach((button) => {
      button.addEventListener("click", () => {
        nInput.value = button.dataset.n;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="sum-cubes-square"]').forEach(init);
})();
