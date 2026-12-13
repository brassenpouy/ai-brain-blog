(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const O = [320, 230];
  const R = 120;
  const BASE = [0, 80, 190, 265];
  const NAMES = ["A", "B", "C", "D"];
  const COLORS = ["tq-a", "tq-b", "tq-c", "tq-d"];

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => value.toFixed(2);

  const lineAt = (deg) => {
    const t = deg * Math.PI / 180;
    const nx = Math.cos(t);
    const ny = Math.sin(t);
    return { nx, ny, d: R + nx * O[0] + ny * O[1] };
  };

  const intersect = (a, b) => {
    const det = a.nx * b.ny - a.ny * b.nx;
    return [
      (a.d * b.ny - a.ny * b.d) / det,
      (a.nx * b.d - a.d * b.nx) / det,
    ];
  };

  const pointOnLine = (line, deg) => {
    const t = deg * Math.PI / 180;
    return [O[0] + R * Math.cos(t), O[1] + R * Math.sin(t)];
  };

  const template = `
    <div class="tq-app">
      <div class="tq-stage">
        <svg id="tq-svg" class="tq-svg" viewBox="0 0 640 460" role="img"
          aria-label="圆外切四边形 ABCD，切点在四条边上"></svg>
      </div>
      <div class="tq-controls">
        <label>调整一条切线
          <input id="tq-angle" type="range" min="65" max="95" step="1" value="80">
          <output id="tq-angle-out">80°</output>
        </label>
      </div>
      <p class="tq-readout" id="tq-readout" aria-live="polite"></p>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#tq-svg");
    const angleInput = root.querySelector("#tq-angle");
    const angleOut = root.querySelector("#tq-angle-out");

    svg.appendChild(make("circle", { cx: O[0], cy: O[1], r: R, class: "tq-circle" }));
    const quad = make("polygon", { class: "tq-quad" });
    svg.appendChild(quad);

    const sideSegs = [];
    for (let i = 0; i < 4; i += 1) {
      sideSegs.push([
        make("line", { class: `tq-seg ${COLORS[(i + 3) % 4]}` }),
        make("line", { class: `tq-seg ${COLORS[i]}` }),
      ]);
    }
    sideSegs.flat().forEach((node) => svg.appendChild(node));

    const tangents = [];
    for (let i = 0; i < 4; i += 1) {
      const dot = make("circle", { r: 4, class: "tq-tangent" });
      tangents.push(dot);
      svg.appendChild(dot);
    }

    const vertices = [];
    const labels = [];
    for (let i = 0; i < 4; i += 1) {
      const dot = make("circle", { r: 6, class: "tq-vertex" });
      const label = make("text", { class: "tq-label", "text-anchor": "middle" });
      label.textContent = NAMES[i];
      vertices.push(dot);
      labels.push(label);
      svg.appendChild(dot);
      svg.appendChild(label);
    }

    const update = () => {
      const angle = Number.parseFloat(angleInput.value) || 80;
      angleInput.value = String(angle);
      angleOut.textContent = `${Math.round(angle)}°`;

      const angles = BASE.slice();
      angles[1] = angle;
      const lines = angles.map(lineAt);
      const V = [];
      for (let i = 0; i < 4; i += 1) {
        V.push(intersect(lines[i], lines[(i + 1) % 4]));
      }

      quad.setAttribute("points", V.map((p) => `${p[0]},${p[1]}`).join(" "));

      const T = angles.map(pointOnLine);
      for (let i = 0; i < 4; i += 1) {
        const prev = V[(i + 3) % 4];
        const next = V[i];
        const t = T[i];
        sideSegs[i][0].setAttribute("x1", prev[0]);
        sideSegs[i][0].setAttribute("y1", prev[1]);
        sideSegs[i][0].setAttribute("x2", t[0]);
        sideSegs[i][0].setAttribute("y2", t[1]);
        sideSegs[i][1].setAttribute("x1", t[0]);
        sideSegs[i][1].setAttribute("y1", t[1]);
        sideSegs[i][1].setAttribute("x2", next[0]);
        sideSegs[i][1].setAttribute("y2", next[1]);
        tangents[i].setAttribute("cx", t[0]);
        tangents[i].setAttribute("cy", t[1]);
      }

      V.forEach((p, i) => {
        vertices[i].setAttribute("cx", p[0]);
        vertices[i].setAttribute("cy", p[1]);
        const dx = p[0] - O[0];
        const dy = p[1] - O[1];
        const len = Math.hypot(dx, dy) || 1;
        labels[i].setAttribute("x", p[0] + (dx / len) * 18);
        labels[i].setAttribute("y", p[1] + (dy / len) * 18 + 5);
      });

      const side = (i) => Math.hypot(V[(i + 3) % 4][0] - V[i][0], V[(i + 3) % 4][1] - V[i][1]);
      const ab = side(1);
      const bc = side(2);
      const cd = side(3);
      const da = side(0);
      const left = ab + cd;
      const right = bc + da;
      root.querySelector("#tq-readout").textContent =
        `AB = ${format(ab)}，BC = ${format(bc)}，CD = ${format(cd)}，DA = ${format(da)}；` +
        `AB + CD = ${format(left)}，BC + DA = ${format(right)}。`;
    };

    angleInput.addEventListener("input", update);
    angleInput.addEventListener("change", update);
    update();
  };

  document.querySelectorAll('[data-viz="tangential-quadrilateral"]').forEach(init);
})();
