(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const A = [80, 380];
  const B = [560, 380];
  const O = [320, 380];
  const R = 240;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => value.toFixed(1);

  const template = `
    <div class="at-app">
      <div class="at-stage">
        <svg id="at-svg" class="at-svg" viewBox="0 0 640 460" role="img"
          aria-label="直角三角形 ABC，CD 是斜边 AB 上的高"></svg>
      </div>
      <div class="at-controls">
        <label>C 的位置
          <input id="at-angle" type="range" min="40" max="140" step="1" value="70">
          <output id="at-angle-out">70°</output>
        </label>
      </div>
      <p class="at-readout" id="at-readout" aria-live="polite"></p>
      <div class="at-presets" role="group" aria-label="示例">
        <button type="button" data-angle="50">50°</button>
        <button type="button" data-angle="70">70°</button>
        <button type="button" data-angle="90">90°</button>
        <button type="button" data-angle="110">110°</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#at-svg");
    const angleInput = root.querySelector("#at-angle");
    const angleOut = root.querySelector("#at-angle-out");

    const tri = make("polygon", { class: "at-tri" });
    const ac = make("line", { class: "at-side" });
    const bc = make("line", { class: "at-side" });
    const cd = make("line", { class: "at-altitude" });
    const rightC = make("path", { class: "at-right" });
    const rightD = make("path", { class: "at-right" });

    const pA = make("circle", { r: 6, class: "at-point" });
    const pB = make("circle", { r: 6, class: "at-point" });
    const pC = make("circle", { r: 6, class: "at-point at-point-c" });
    const pD = make("circle", { r: 6, class: "at-point at-point-d" });

    const lA = make("text", { class: "at-label", "text-anchor": "middle" });
    const lB = make("text", { class: "at-label", "text-anchor": "middle" });
    const lC = make("text", { class: "at-label", "text-anchor": "middle" });
    const lD = make("text", { class: "at-label", "text-anchor": "middle" });
    lA.textContent = "A";
    lB.textContent = "B";
    lC.textContent = "C";
    lD.textContent = "D";

    [tri, ac, bc, cd, rightC, rightD, pA, pB, pC, pD, lA, lB, lC, lD]
      .forEach((node) => svg.appendChild(node));

    const rightAngle = (p, q1, q2, size) => {
      const u1 = Math.hypot(q1[0] - p[0], q1[1] - p[1]);
      const u2 = Math.hypot(q2[0] - p[0], q2[1] - p[1]);
      const v1 = [(q1[0] - p[0]) / u1 * size, (q1[1] - p[1]) / u1 * size];
      const v2 = [(q2[0] - p[0]) / u2 * size, (q2[1] - p[1]) / u2 * size];
      return `M ${p[0] + v1[0]} ${p[1] + v1[1]} L ${p[0] + v1[0] + v2[0]} ${p[1] + v1[1] + v2[1]} L ${p[0] + v2[0]} ${p[1] + v2[1]}`;
    };

    const update = () => {
      const theta = (Number.parseFloat(angleInput.value) || 70) * Math.PI / 180;
      const C = [O[0] + R * Math.cos(theta), O[1] - R * Math.sin(theta)];
      const D = [C[0], 380];
      const AD = D[0] - A[0];
      const DB = B[0] - D[0];
      const CD = 380 - C[1];

      angleInput.value = String(Math.round(theta * 180 / Math.PI));
      angleOut.textContent = `${Math.round(theta * 180 / Math.PI)}°`;

      tri.setAttribute("points", `${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]}`);
      ac.setAttribute("x1", A[0]);
      ac.setAttribute("y1", A[1]);
      ac.setAttribute("x2", C[0]);
      ac.setAttribute("y2", C[1]);
      bc.setAttribute("x1", B[0]);
      bc.setAttribute("y1", B[1]);
      bc.setAttribute("x2", C[0]);
      bc.setAttribute("y2", C[1]);
      cd.setAttribute("x1", C[0]);
      cd.setAttribute("y1", C[1]);
      cd.setAttribute("x2", D[0]);
      cd.setAttribute("y2", D[1]);

      rightC.setAttribute("d", rightAngle(C, A, B, 18));
      rightD.setAttribute("d", rightAngle(D, C, B, 14));

      pA.setAttribute("cx", A[0]);
      pA.setAttribute("cy", A[1]);
      pB.setAttribute("cx", B[0]);
      pB.setAttribute("cy", B[1]);
      pC.setAttribute("cx", C[0]);
      pC.setAttribute("cy", C[1]);
      pD.setAttribute("cx", D[0]);
      pD.setAttribute("cy", D[1]);

      lA.setAttribute("x", A[0] - 18);
      lA.setAttribute("y", A[1] + 24);
      lB.setAttribute("x", B[0] + 18);
      lB.setAttribute("y", B[1] + 24);
      lC.setAttribute("x", C[0]);
      lC.setAttribute("y", C[1] - 16);
      lD.setAttribute("x", D[0]);
      lD.setAttribute("y", D[1] + 26);

      root.querySelector("#at-readout").textContent =
        `AD = ${format(AD)}，DB = ${format(DB)}，CD = ${format(CD)}；` +
        `CD² = ${format(CD * CD)}，AD·DB = ${format(AD * DB)}。` +
        ` AC² = ${format(AD * (AD + DB))}，BC² = ${format(DB * (AD + DB))}。`;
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

  document.querySelectorAll('[data-viz="altitude-theorem"]').forEach(init);
})();
