(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const O = [320, 230];
  const R = 160;
  const FIXED = [150, 250, 340];
  const NAMES = ["A", "B", "C", "D"];

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const pointAt = (deg) => {
    const t = deg * Math.PI / 180;
    return [O[0] + R * Math.cos(t), O[1] + R * Math.sin(t)];
  };

  const angleAt = (p, q, r) => {
    const v1 = [q[0] - p[0], q[1] - p[1]];
    const v2 = [r[0] - p[0], r[1] - p[1]];
    const dot = v1[0] * v2[0] + v1[1] * v2[1];
    const len = Math.hypot(...v1) * Math.hypot(...v2);
    return Math.acos(Math.max(-1, Math.min(1, dot / len))) * 180 / Math.PI;
  };

  const format = (value) => value.toFixed(1);

  const template = `
    <div class="cy-app">
      <div class="cy-stage">
        <svg id="cy-svg" class="cy-svg" viewBox="0 0 640 460" role="img"
          aria-label="圆内接四边形 ABCD，拖动 D 观察对角和"></svg>
      </div>
      <div class="cy-controls">
        <label>D 在圆上的位置
          <input id="cy-d" type="range" min="10" max="100" step="1" value="60">
          <output id="cy-d-out">60°</output>
        </label>
      </div>
      <p class="cy-readout" id="cy-readout" aria-live="polite"></p>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#cy-svg");
    const dInput = root.querySelector("#cy-d");
    const dOut = root.querySelector("#cy-d-out");

    svg.appendChild(make("circle", { cx: O[0], cy: O[1], r: R, class: "cy-circle" }));
    const quad = make("polygon", { class: "cy-quad" });
    svg.appendChild(quad);

    const points = {};
    NAMES.forEach((key) => {
      points[key] = make("circle", { r: 6, class: "cy-point" });
      svg.appendChild(points[key]);
    });
    const labels = {};
    NAMES.forEach((key) => {
      labels[key] = make("text", { class: "cy-label", "text-anchor": "middle" });
      labels[key].textContent = key;
      svg.appendChild(labels[key]);
    });

    const update = () => {
      const d = Number.parseFloat(dInput.value) || 60;
      dInput.value = String(d);
      dOut.textContent = `${Math.round(d)}°`;

      const degs = [FIXED[0], FIXED[1], FIXED[2], d];
      const pts = degs.map(pointAt);

      quad.setAttribute("points", pts.map((p) => `${p[0]},${p[1]}`).join(" "));

      pts.forEach((p, i) => {
        const key = NAMES[i];
        points[key].setAttribute("cx", p[0]);
        points[key].setAttribute("cy", p[1]);
        const dx = p[0] - O[0];
        const dy = p[1] - O[1];
        const len = Math.hypot(dx, dy) || 1;
        labels[key].setAttribute("x", p[0] + (dx / len) * 18);
        labels[key].setAttribute("y", p[1] + (dy / len) * 18 + 5);
      });

      const a = angleAt(pts[0], pts[1], pts[3]);
      const b = angleAt(pts[1], pts[0], pts[2]);
      const c = angleAt(pts[2], pts[1], pts[3]);
      const dAngle = angleAt(pts[3], pts[0], pts[2]);
      root.querySelector("#cy-readout").textContent =
        `∠A = ${format(a)}°，∠C = ${format(c)}°；和 = ${format(a + c)}°。` +
        ` ∠B = ${format(b)}°，∠D = ${format(dAngle)}°；和 = ${format(b + dAngle)}°。`;
    };

    dInput.addEventListener("input", update);
    dInput.addEventListener("change", update);
    update();
  };

  document.querySelectorAll('[data-viz="cyclic-quadrilateral"]').forEach(init);
})();
