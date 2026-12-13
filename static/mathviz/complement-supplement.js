(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const OX = 360;
  const OY = 300;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const point = (angle, radius) => {
    const rad = (angle * Math.PI) / 180;
    return {
      x: OX + radius * Math.cos(rad),
      y: OY - radius * Math.sin(rad),
    };
  };

  const arc = (from, to, radius) => {
    const start = point(from, radius);
    const end = point(to, radius);
    const large = to - from > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${large} 0 ${end.x} ${end.y}`;
  };

  const format = (value) => {
    const v = Object.is(value, -0) ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(1);
  };

  const template = `
    <div class="cs-app">
      <div class="cs-stage">
        <svg id="cs-svg" class="cs-svg" viewBox="0 0 720 360" role="img"
          aria-label="一个角、它的余角和补角"></svg>
      </div>
      <div class="cs-controls">
        <label>角度 x
          <input id="cs-x" type="range" min="0" max="90" step="1" value="30">
          <output id="cs-x-out">30°</output>
        </label>
      </div>
      <p class="cs-readout" id="cs-readout" aria-live="polite"></p>
      <div class="cs-presets" role="group" aria-label="示例">
        <button type="button" data-x="10">10°</button>
        <button type="button" data-x="30">30°</button>
        <button type="button" data-x="45">45°</button>
        <button type="button" data-x="60">60°</button>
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
    const xInput = root.querySelector("#cs-x");
    const xOut = root.querySelector("#cs-x-out");

    const rays = [
      { angle: 0, label: "0°" },
      { angle: 90, label: "90°" },
      { angle: 180, label: "180°" },
    ];
    rays.forEach((ray) => {
      const end = point(ray.angle, 260);
      svg.appendChild(
        make("line", {
          x1: OX,
          y1: OY,
          x2: end.x,
          y2: end.y,
          class: "cs-ray",
        })
      );
      const label = make("text", {
        x: end.x,
        y: end.y + (ray.angle === 90 ? -8 : 24),
        class: "cs-ray-label",
        "text-anchor": "middle",
      });
      label.textContent = ray.label;
      svg.appendChild(label);
    });

    const movingRay = make("line", {
      x1: OX,
      y1: OY,
      x2: OX,
      y2: OY,
      class: "cs-ray cs-ray-x",
    });
    const xArc = make("path", { class: "cs-arc cs-arc-x" });
    const complementArc = make("path", { class: "cs-arc cs-arc-c" });
    const supplementArc = make("path", { class: "cs-arc cs-arc-s" });
    const xLabel = make("text", { class: "cs-label cs-label-x", "text-anchor": "middle" });
    const complementLabel = make("text", { class: "cs-label cs-label-c", "text-anchor": "middle" });
    const supplementLabel = make("text", { class: "cs-label cs-label-s", "text-anchor": "middle" });
    const center = make("circle", { cx: OX, cy: OY, r: 4, class: "cs-center" });

    [movingRay, xArc, complementArc, supplementArc, xLabel, complementLabel, supplementLabel, center].forEach(
      (node) => svg.appendChild(node)
    );

    const update = () => {
      const x = Number.parseFloat(xInput.value) || 0;
      xInput.value = String(x);
      xOut.textContent = `${format(x)}°`;

      const end = point(x, 260);
      movingRay.setAttribute("x2", end.x);
      movingRay.setAttribute("y2", end.y);

      xArc.setAttribute("d", x < 0.5 ? "" : arc(0, x, 55));
      complementArc.setAttribute("d", x > 89.5 ? "" : arc(x, 90, 82));
      supplementArc.setAttribute("d", x > 179.5 ? "" : arc(x, 180, 112));

      const xMid = point(x / 2, 76);
      const cMid = point((x + 90) / 2, 108);
      const sMid = point((x + 180) / 2, 142);
      xLabel.setAttribute("x", xMid.x);
      xLabel.setAttribute("y", xMid.y + 5);
      xLabel.textContent = x < 0.5 ? "" : `x = ${format(x)}°`;
      complementLabel.setAttribute("x", cMid.x);
      complementLabel.setAttribute("y", cMid.y + 5);
      complementLabel.textContent = x > 89.5 ? "" : `余角 ${format(90 - x)}°`;
      supplementLabel.setAttribute("x", sMid.x);
      supplementLabel.setAttribute("y", sMid.y + 5);
      supplementLabel.textContent = `补角 ${format(180 - x)}°`;

      const complement = 90 - x;
      const supplement = 180 - x;
      const rhs = 2 * complement + 10;
      const diff = supplement - rhs;
      let relation;
      if (Math.abs(diff) < 1e-9) {
        relation = "补角正好等于余角的 2 倍加 10°，x 是解。";
      } else if (diff > 0) {
        relation = `补角比“余角的 2 倍加 10°”多 ${format(diff)}°。`;
      } else {
        relation = `补角比“余角的 2 倍加 10°”少 ${format(-diff)}°。`;
      }
      root.querySelector("#cs-readout").textContent =
        `x = ${format(x)}°：余角 = ${format(complement)}°，补角 = ${format(supplement)}°；` +
        `2 × 余角 + 10° = ${format(rhs)}°。${relation}`;
      root.querySelector("#cs-readout").dataset.solved = Math.abs(diff) < 1e-9 ? "true" : "false";
    };

    xInput.addEventListener("input", update);
    xInput.addEventListener("change", update);

    root.querySelectorAll("[data-x]").forEach((button) => {
      button.addEventListener("click", () => {
        xInput.value = button.dataset.x;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="complement-supplement"]').forEach(init);
})();
