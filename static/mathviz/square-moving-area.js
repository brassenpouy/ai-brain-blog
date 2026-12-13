(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const A = [80, 70];
  const B = [480, 70];
  const C = [480, 470];
  const D = [80, 470];
  const SCALE = 50;
  const SIDE = 8;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => value.toFixed(1);

  const template = `
    <div class="sp-app">
      <div class="sp-stage">
        <svg id="sp-main" class="sp-svg" viewBox="0 0 560 520" role="img"
          aria-label="正方形 ABCD 中，P 在 BC 上，Q 在 CD 上，BP 等于 CQ"></svg>
      </div>
      <div class="sp-stage sp-graph-stage">
        <svg id="sp-graph" class="sp-graph" viewBox="0 0 560 190" role="img"
          aria-label="三角形 APQ 的面积随 x 变化的图像"></svg>
      </div>
      <div class="sp-controls">
        <label>BP = CQ = x
          <input id="sp-x" type="range" min="0" max="8" step="0.1" value="2">
          <output id="sp-x-out">2.0</output>
        </label>
      </div>
      <p class="sp-readout" id="sp-readout" aria-live="polite"></p>
      <div class="sp-presets" role="group" aria-label="示例">
        <button type="button" data-x="0">x = 0</button>
        <button type="button" data-x="4">x = 4</button>
        <button type="button" data-x="8">x = 8</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const main = root.querySelector("#sp-main");
    const graph = root.querySelector("#sp-graph");
    const xInput = root.querySelector("#sp-x");
    const xOut = root.querySelector("#sp-x-out");

    const square = make("polygon", { class: "sp-square" });
    const tri = make("polygon", { class: "sp-tri" });
    const ap = make("line", { class: "sp-seg sp-seg-ap" });
    const aq = make("line", { class: "sp-seg sp-seg-aq" });
    const pq = make("line", { class: "sp-seg sp-seg-pq" });
    const pPoint = make("circle", { r: 7, class: "sp-point sp-point-p" });
    const qPoint = make("circle", { r: 7, class: "sp-point sp-point-q" });
    const labels = {};
    ["A", "B", "C", "D", "P", "Q"].forEach((key) => {
      labels[key] = make("text", { class: "sp-label", "text-anchor": "middle" });
      labels[key].textContent = key;
    });

    [square, tri, ap, aq, pq, pPoint, qPoint, ...Object.values(labels)]
      .forEach((node) => main.appendChild(node));

    const gx0 = 54;
    const gy0 = 160;
    const gw = 480;
    const gh = 120;
    const yMin = 20;
    const yMax = 33;
    const xToG = (x) => gx0 + (x / 8) * gw;
    const yToG = (y) => gy0 - ((y - yMin) / (yMax - yMin)) * gh;

    const gAxisX = make("line", { x1: gx0, y1: gy0, x2: gx0 + gw, y2: gy0, class: "sp-axis" });
    const gAxisY = make("line", { x1: gx0, y1: gy0 - gh, x2: gx0, y2: gy0, class: "sp-axis" });
    const gCurve = make("polyline", { class: "sp-curve" });
    const gDot = make("circle", { r: 6, class: "sp-graph-dot" });
    const gMin = make("circle", { r: 5, class: "sp-graph-min" });
    const gMinLabel = make("text", { x: xToG(4) + 8, y: yToG(24) + 18, class: "sp-graph-label" });
    gMinLabel.textContent = "最小值 24";
    const gXLabel = make("text", { x: gx0 + gw + 8, y: gy0 + 24, class: "sp-graph-label", "text-anchor": "start" });
    gXLabel.textContent = "x";
    const gYLabel = make("text", { x: gx0 - 10, y: gy0 - gh - 6, class: "sp-graph-label", "text-anchor": "end" });
    gYLabel.textContent = "面积";

    [gAxisX, gAxisY, gCurve, gMin, gMinLabel, gDot, gXLabel, gYLabel]
      .forEach((node) => graph.appendChild(node));

    const curvePoints = [];
    for (let i = 0; i <= 80; i += 1) {
      const x = (i / 80) * 8;
      const area = 24 + 0.5 * (x - 4) * (x - 4);
      curvePoints.push(`${xToG(x)},${yToG(area)}`);
    }
    gCurve.setAttribute("points", curvePoints.join(" "));
    gMin.setAttribute("cx", xToG(4));
    gMin.setAttribute("cy", yToG(24));

    [0, 4, 8].forEach((x) => {
      const label = make("text", { x: xToG(x), y: gy0 + 24, class: "sp-graph-label", "text-anchor": "middle" });
      label.textContent = String(x);
      graph.appendChild(label);
    });

    const update = () => {
      const x = Number.parseFloat(xInput.value) || 0;
      xInput.value = String(x);
      xOut.textContent = format(x);

      const P = [B[0], B[1] + x * SCALE];
      const Q = [C[0] - x * SCALE, C[1]];
      const area = 24 + 0.5 * (x - 4) * (x - 4);

      square.setAttribute("points", `${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]} ${D[0]},${D[1]}`);
      tri.setAttribute("points", `${A[0]},${A[1]} ${P[0]},${P[1]} ${Q[0]},${Q[1]}`);

      ap.setAttribute("x1", A[0]);
      ap.setAttribute("y1", A[1]);
      ap.setAttribute("x2", P[0]);
      ap.setAttribute("y2", P[1]);
      aq.setAttribute("x1", A[0]);
      aq.setAttribute("y1", A[1]);
      aq.setAttribute("x2", Q[0]);
      aq.setAttribute("y2", Q[1]);
      pq.setAttribute("x1", P[0]);
      pq.setAttribute("y1", P[1]);
      pq.setAttribute("x2", Q[0]);
      pq.setAttribute("y2", Q[1]);

      pPoint.setAttribute("cx", P[0]);
      pPoint.setAttribute("cy", P[1]);
      qPoint.setAttribute("cx", Q[0]);
      qPoint.setAttribute("cy", Q[1]);

      labels.A.setAttribute("x", A[0] - 18);
      labels.A.setAttribute("y", A[1] - 12);
      labels.B.setAttribute("x", B[0] + 18);
      labels.B.setAttribute("y", B[1] - 12);
      labels.C.setAttribute("x", C[0] + 18);
      labels.C.setAttribute("y", C[1] + 24);
      labels.D.setAttribute("x", D[0] - 18);
      labels.D.setAttribute("y", D[1] + 24);
      labels.P.setAttribute("x", P[0] + 18);
      labels.P.setAttribute("y", P[1] + 5);
      labels.Q.setAttribute("x", Q[0] + (x > 4 ? 18 : -18));
      labels.Q.setAttribute("y", Q[1] + 26);

      gDot.setAttribute("cx", xToG(x));
      gDot.setAttribute("cy", yToG(area));

      const atMin = Math.abs(x - 4) < 0.05;
      root.querySelector("#sp-readout").dataset.min = atMin ? "true" : "false";
      root.querySelector("#sp-readout").textContent =
        `BP = CQ = ${format(x)}；PC = ${format(SIDE - x)}，DQ = ${format(SIDE - x)}；` +
        `△APQ 的面积 = ${format(area)}。` +
        (atMin ? " 在 x = 4 时取到最小值 24。" : " 面积还可以更小。");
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

  document.querySelectorAll('[data-viz="square-moving-area"]').forEach(init);
})();
