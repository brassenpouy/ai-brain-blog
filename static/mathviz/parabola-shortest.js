(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const XMIN = -3.5;
  const XMAX = 5.5;
  const YMIN = -5.5;
  const YMAX = 4.5;
  const W = 640;
  const H = 460;
  const ML = 58;
  const MR = 24;
  const MT = 28;
  const MB = 46;
  const PW = W - ML - MR;
  const PH = H - MT - MB;
  const A = [-1, 0];
  const B = [3, 0];
  const C = [0, -3];

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => value.toFixed(2);
  const f = (x) => x * x - 2 * x - 3;

  const template = `
    <div class="ps-app">
      <div class="ps-stage">
        <svg id="ps-svg" class="ps-svg" viewBox="0 0 640 460" role="img"
          aria-label="抛物线 y=x²-2x-3，P 在对称轴 x=1 上"></svg>
      </div>
      <div class="ps-controls">
        <label>P 在对称轴上的位置
          <input id="ps-y" type="range" min="-4" max="2" step="0.1" value="1">
          <output id="ps-y-out">1.0</output>
        </label>
      </div>
      <p class="ps-readout" id="ps-readout" aria-live="polite"></p>
      <div class="ps-presets" role="group" aria-label="示例">
        <button type="button" data-y="1">P 在上方</button>
        <button type="button" data-y="-2">P 在最短位置</button>
        <button type="button" data-y="-4">P 在下方</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#ps-svg");
    const yInput = root.querySelector("#ps-y");
    const yOut = root.querySelector("#ps-y-out");

    const xToPx = (x) => ML + ((x - XMIN) / (XMAX - XMIN)) * PW;
    const yToPx = (y) => MT + PH - ((y - YMIN) / (YMAX - YMIN)) * PH;

    const axes = [
      make("line", { x1: ML, y1: yToPx(0), x2: ML + PW, y2: yToPx(0), class: "ps-axis" }),
      make("line", { x1: xToPx(0), y1: MT, x2: xToPx(0), y2: MT + PH, class: "ps-axis" }),
    ];
    axes.forEach((node) => svg.appendChild(node));

    const axis = make("line", {
      x1: xToPx(1),
      y1: MT,
      x2: xToPx(1),
      y2: MT + PH,
      class: "ps-symaxis",
    });
    svg.appendChild(axis);

    const guide = make("line", {
      x1: xToPx(B[0]),
      y1: yToPx(B[1]),
      x2: xToPx(C[0]),
      y2: yToPx(C[1]),
      class: "ps-guide",
    });
    svg.appendChild(guide);

    const curve = make("polyline", { class: "ps-curve" });
    const points = [];
    for (let i = 0; i <= 120; i += 1) {
      const x = XMIN + (i / 120) * (XMAX - XMIN);
      points.push(`${xToPx(x)},${yToPx(f(x))}`);
    }
    curve.setAttribute("points", points.join(" "));
    svg.appendChild(curve);

    const pa = make("line", { class: "ps-seg ps-seg-pa" });
    const pb = make("line", { class: "ps-seg ps-seg-pb" });
    const pc = make("line", { class: "ps-seg ps-seg-pc" });
    const pMark = make("circle", { r: 7, class: "ps-point ps-point-p" });
    const aMark = make("circle", { r: 5, class: "ps-point" });
    const bMark = make("circle", { r: 5, class: "ps-point" });
    const cMark = make("circle", { r: 5, class: "ps-point" });

    const labels = {};
    ["A", "B", "C", "P"].forEach((key) => {
      labels[key] = make("text", { class: "ps-label", "text-anchor": "middle" });
      labels[key].textContent = key;
    });

    [pa, pb, pc, pMark, aMark, bMark, cMark, ...Object.values(labels)]
      .forEach((node) => svg.appendChild(node));

    const update = () => {
      const py = Number.parseFloat(yInput.value) || 0;
      const P = [1, py];
      yInput.value = String(py);
      yOut.textContent = format(py);

      pa.setAttribute("x1", xToPx(P[0]));
      pa.setAttribute("y1", yToPx(P[1]));
      pa.setAttribute("x2", xToPx(A[0]));
      pa.setAttribute("y2", yToPx(A[1]));
      pb.setAttribute("x1", xToPx(P[0]));
      pb.setAttribute("y1", yToPx(P[1]));
      pb.setAttribute("x2", xToPx(B[0]));
      pb.setAttribute("y2", yToPx(B[1]));
      pc.setAttribute("x1", xToPx(P[0]));
      pc.setAttribute("y1", yToPx(P[1]));
      pc.setAttribute("x2", xToPx(C[0]));
      pc.setAttribute("y2", yToPx(C[1]));

      pMark.setAttribute("cx", xToPx(P[0]));
      pMark.setAttribute("cy", yToPx(P[1]));
      aMark.setAttribute("cx", xToPx(A[0]));
      aMark.setAttribute("cy", yToPx(A[1]));
      bMark.setAttribute("cx", xToPx(B[0]));
      bMark.setAttribute("cy", yToPx(B[1]));
      cMark.setAttribute("cx", xToPx(C[0]));
      cMark.setAttribute("cy", yToPx(C[1]));

      labels.A.setAttribute("x", xToPx(A[0]) - 16);
      labels.A.setAttribute("y", yToPx(A[1]) + 24);
      labels.B.setAttribute("x", xToPx(B[0]) + 16);
      labels.B.setAttribute("y", yToPx(B[1]) + 24);
      labels.C.setAttribute("x", xToPx(C[0]) - 16);
      labels.C.setAttribute("y", yToPx(C[1]) + 24);
      labels.P.setAttribute("x", xToPx(P[0]) + 16);
      labels.P.setAttribute("y", yToPx(P[1]) - 10);

      const paLen = Math.hypot(P[0] - A[0], P[1] - A[1]);
      const pbLen = Math.hypot(P[0] - B[0], P[1] - B[1]);
      const pcLen = Math.hypot(P[0] - C[0], P[1] - C[1]);
      const min = Math.hypot(B[0] - C[0], B[1] - C[1]);
      const atMin = Math.abs(py - (-2)) < 0.05;
      root.querySelector("#ps-readout").dataset.min = atMin ? "true" : "false";
      root.querySelector("#ps-readout").textContent =
        `P = (1, ${format(py)})；PA = ${format(paLen)}，PB = ${format(pbLen)}，` +
        `PC = ${format(pcLen)}；PA + PC = ${format(paLen + pcLen)}。` +
        ` 最小值是 BC = ${format(min)}。` +
        (atMin ? " 此时 P 在 BC 上，取到最小值。" : "");
    };

    yInput.addEventListener("input", update);
    yInput.addEventListener("change", update);
    root.querySelectorAll("[data-y]").forEach((button) => {
      button.addEventListener("click", () => {
        yInput.value = button.dataset.y;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="parabola-shortest"]').forEach(init);
})();
