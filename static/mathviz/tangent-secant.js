(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const O = [340, 230];
  const R = 150;
  const P = [80, 230];
  const D0 = Math.hypot(O[0] - P[0], O[1] - P[1]);
  const TAN = Math.sqrt(D0 * D0 - R * R);
  const A_ANGLE = -Math.acos(R / D0);
  const A = [P[0] + TAN * Math.cos(A_ANGLE), P[1] + TAN * Math.sin(A_ANGLE)];

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => value.toFixed(2);

  const template = `
    <div class="ts-app">
      <div class="ts-stage">
        <svg id="ts-svg" class="ts-svg" viewBox="0 0 640 460" role="img"
          aria-label="圆外一点 P 作切线 PA 和割线 PCD"></svg>
      </div>
      <div class="ts-controls">
        <label>割线 PCD 的角度
          <input id="ts-angle" type="range" min="-30" max="30" step="1" value="12">
          <output id="ts-angle-out">12°</output>
        </label>
      </div>
      <p class="ts-readout" id="ts-readout" aria-live="polite"></p>
      <div class="ts-presets" role="group" aria-label="示例">
        <button type="button" data-angle="-30">-30°</button>
        <button type="button" data-angle="0">0°</button>
        <button type="button" data-angle="30">30°</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#ts-svg");
    const angleInput = root.querySelector("#ts-angle");
    const angleOut = root.querySelector("#ts-angle-out");

    svg.appendChild(make("circle", { cx: O[0], cy: O[1], r: R, class: "ts-circle" }));

    const tangent = make("line", { class: "ts-tangent" });
    const secant = make("line", { class: "ts-secant" });
    const pa = make("line", { class: "ts-seg ts-seg-pa" });
    const pc = make("line", { class: "ts-seg ts-seg-pc" });
    const pMark = make("circle", { r: 6, class: "ts-point ts-point-p" });
    const aMark = make("circle", { r: 6, class: "ts-point ts-point-a" });
    const cMark = make("circle", { r: 6, class: "ts-point ts-point-c" });
    const dMark = make("circle", { r: 6, class: "ts-point ts-point-d" });
    const labels = {};
    ["P", "A", "C", "D"].forEach((key) => {
      labels[key] = make("text", { class: "ts-label", "text-anchor": "middle" });
      labels[key].textContent = key;
    });

    [tangent, secant, pa, pc, pMark, aMark, cMark, dMark, ...Object.values(labels)]
      .forEach((node) => svg.appendChild(node));

    const update = () => {
      const deg = Number.parseFloat(angleInput.value) || 0;
      const theta = deg * Math.PI / 180;
      angleInput.value = String(deg);
      angleOut.textContent = `${Math.round(deg)}°`;

      const ux = Math.cos(theta);
      const uy = Math.sin(theta);
      const wx = P[0] - O[0];
      const wy = P[1] - O[1];
      const b = 2 * (ux * wx + uy * wy);
      const c = wx * wx + wy * wy - R * R;
      const disc = b * b - 4 * c;
      const sq = Math.sqrt(Math.max(0, disc));
      const s1 = (-b - sq) / 2;
      const s2 = (-b + sq) / 2;
      const C = [P[0] + s1 * ux, P[1] + s1 * uy];
      const D = [P[0] + s2 * ux, P[1] + s2 * uy];

      tangent.setAttribute("x1", P[0]);
      tangent.setAttribute("y1", P[1]);
      tangent.setAttribute("x2", A[0]);
      tangent.setAttribute("y2", A[1]);
      secant.setAttribute("x1", P[0]);
      secant.setAttribute("y1", P[1]);
      secant.setAttribute("x2", D[0]);
      secant.setAttribute("y2", D[1]);

      pa.setAttribute("x1", P[0]);
      pa.setAttribute("y1", P[1]);
      pa.setAttribute("x2", A[0]);
      pa.setAttribute("y2", A[1]);
      pc.setAttribute("x1", P[0]);
      pc.setAttribute("y1", P[1]);
      pc.setAttribute("x2", C[0]);
      pc.setAttribute("y2", C[1]);

      pMark.setAttribute("cx", P[0]);
      pMark.setAttribute("cy", P[1]);
      aMark.setAttribute("cx", A[0]);
      aMark.setAttribute("cy", A[1]);
      cMark.setAttribute("cx", C[0]);
      cMark.setAttribute("cy", C[1]);
      dMark.setAttribute("cx", D[0]);
      dMark.setAttribute("cy", D[1]);

      labels.P.setAttribute("x", P[0] - 18);
      labels.P.setAttribute("y", P[1] + 5);
      labels.A.setAttribute("x", A[0] + 14);
      labels.A.setAttribute("y", A[1] - 10);
      labels.C.setAttribute("x", C[0] - 14);
      labels.C.setAttribute("y", C[1] - 10);
      labels.D.setAttribute("x", D[0] + 14);
      labels.D.setAttribute("y", D[1] + 20);

      const pcLen = Math.hypot(C[0] - P[0], C[1] - P[1]);
      const pdLen = Math.hypot(D[0] - P[0], D[1] - P[1]);
      root.querySelector("#ts-readout").textContent =
        `PA = ${format(TAN)}，PA² = ${format(TAN * TAN)}。` +
        ` PC = ${format(pcLen)}，PD = ${format(pdLen)}；PC·PD = ${format(pcLen * pdLen)}。`;
    };

    angleInput.addEventListener("input", update);
    angleInput.addEventListener("change", update);
    root.querySelectorAll("[data-angle]").forEach((button) => {
      button.addEventListener("click", () => {
        angleInput.value = button.dataset.angle;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="tangent-secant"]').forEach(init);
})();
