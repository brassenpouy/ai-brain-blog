(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const O = [320, 230];
  const R = 170;
  const A_ANGLE = 10;
  const B_ANGLE = 200;
  const C_ANGLE = 90;
  const D_ANGLE = 260;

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

  const format = (value) => value.toFixed(2);

  const lineIntersection = (p1, p2, p3, p4) => {
    const x1 = p1[0], y1 = p1[1], x2 = p2[0], y2 = p2[1];
    const x3 = p3[0], y3 = p3[1], x4 = p4[0], y4 = p4[1];
    const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (Math.abs(den) < 1e-9) return null;
    const a = x1 * y2 - y1 * x2;
    const b = x3 * y4 - y3 * x4;
    return [
      (a * (x3 - x4) - (x1 - x2) * b) / den,
      (a * (y3 - y4) - (y1 - y2) * b) / den,
    ];
  };

  const template = `
    <div class="ic-app">
      <div class="ic-stage">
        <svg id="ic-svg" class="ic-svg" viewBox="0 0 640 460" role="img"
          aria-label="圆内两条弦 AB、CD 相交于 P"></svg>
      </div>
      <div class="ic-controls">
        <label>旋转弦 CD
          <input id="ic-delta" type="range" min="-30" max="30" step="1" value="0">
          <output id="ic-delta-out">0°</output>
        </label>
      </div>
      <p class="ic-readout" id="ic-readout" aria-live="polite"></p>
      <div class="ic-presets" role="group" aria-label="示例">
        <button type="button" data-delta="-20">-20°</button>
        <button type="button" data-delta="0">0°</button>
        <button type="button" data-delta="20">20°</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#ic-svg");
    const deltaInput = root.querySelector("#ic-delta");
    const deltaOut = root.querySelector("#ic-delta-out");

    svg.appendChild(make("circle", { cx: O[0], cy: O[1], r: R, class: "ic-circle" }));

    const chordAB = make("line", { class: "ic-chord ic-chord-ab" });
    const chordCD = make("line", { class: "ic-chord ic-chord-cd" });
    const pa = make("line", { class: "ic-seg ic-seg-pa" });
    const pb = make("line", { class: "ic-seg ic-seg-pb" });
    const pc = make("line", { class: "ic-seg ic-seg-pc" });
    const pd = make("line", { class: "ic-seg ic-seg-pd" });
    const pMark = make("circle", { r: 7, class: "ic-point ic-point-p" });

    const points = {};
    ["A", "B", "C", "D"].forEach((key) => {
      points[key] = make("circle", { r: 6, class: `ic-point ic-point-${key.toLowerCase()}` });
    });
    const labels = {};
    ["A", "B", "C", "D", "P"].forEach((key) => {
      labels[key] = make("text", { class: "ic-label", "text-anchor": "middle" });
      labels[key].textContent = key;
    });

    [chordAB, chordCD, pa, pb, pc, pd, pMark, ...Object.values(points), ...Object.values(labels)]
      .forEach((node) => svg.appendChild(node));

    const update = () => {
      const delta = Number.parseFloat(deltaInput.value) || 0;
      deltaInput.value = String(delta);
      deltaOut.textContent = `${Math.round(delta)}°`;

      const A = pointAt(A_ANGLE);
      const B = pointAt(B_ANGLE);
      const C = pointAt(C_ANGLE + delta);
      const D = pointAt(D_ANGLE + delta);
      const P = lineIntersection(A, B, C, D) || [O[0], O[1]];

      chordAB.setAttribute("x1", A[0]);
      chordAB.setAttribute("y1", A[1]);
      chordAB.setAttribute("x2", B[0]);
      chordAB.setAttribute("y2", B[1]);
      chordCD.setAttribute("x1", C[0]);
      chordCD.setAttribute("y1", C[1]);
      chordCD.setAttribute("x2", D[0]);
      chordCD.setAttribute("y2", D[1]);

      [[pa, A], [pb, B], [pc, C], [pd, D]].forEach(([line, point]) => {
        line.setAttribute("x1", P[0]);
        line.setAttribute("y1", P[1]);
        line.setAttribute("x2", point[0]);
        line.setAttribute("y2", point[1]);
      });

      pMark.setAttribute("cx", P[0]);
      pMark.setAttribute("cy", P[1]);
      points.A.setAttribute("cx", A[0]);
      points.A.setAttribute("cy", A[1]);
      points.B.setAttribute("cx", B[0]);
      points.B.setAttribute("cy", B[1]);
      points.C.setAttribute("cx", C[0]);
      points.C.setAttribute("cy", C[1]);
      points.D.setAttribute("cx", D[0]);
      points.D.setAttribute("cy", D[1]);

      labels.A.setAttribute("x", A[0] + (A[0] < O[0] ? -16 : 16));
      labels.A.setAttribute("y", A[1] - 10);
      labels.B.setAttribute("x", B[0] + (B[0] < O[0] ? -16 : 16));
      labels.B.setAttribute("y", B[1] + 20);
      labels.C.setAttribute("x", C[0] + (C[0] < O[0] ? -16 : 16));
      labels.C.setAttribute("y", C[1] - 10);
      labels.D.setAttribute("x", D[0] + (D[0] < O[0] ? -16 : 16));
      labels.D.setAttribute("y", D[1] + 20);
      labels.P.setAttribute("x", P[0] + 16);
      labels.P.setAttribute("y", P[1] - 10);

      const paLen = Math.hypot(P[0] - A[0], P[1] - A[1]);
      const pbLen = Math.hypot(P[0] - B[0], P[1] - B[1]);
      const pcLen = Math.hypot(P[0] - C[0], P[1] - C[1]);
      const pdLen = Math.hypot(P[0] - D[0], P[1] - D[1]);
      root.querySelector("#ic-readout").textContent =
        `PA = ${format(paLen)}，PB = ${format(pbLen)}；PA·PB = ${format(paLen * pbLen)}。` +
        ` PC = ${format(pcLen)}，PD = ${format(pdLen)}；PC·PD = ${format(pcLen * pdLen)}。`;
    };

    deltaInput.addEventListener("input", update);
    deltaInput.addEventListener("change", update);
    root.querySelectorAll("[data-delta]").forEach((button) => {
      button.addEventListener("click", () => {
        deltaInput.value = button.dataset.delta;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="intersecting-chords"]').forEach(init);
})();
