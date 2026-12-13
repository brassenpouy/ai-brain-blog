(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const XMIN = -5;
  const XMAX = 8;
  const YMIN = -10;
  const YMAX = 12;
  const W = 640;
  const H = 460;
  const ML = 56;
  const MR = 24;
  const MT = 26;
  const MB = 44;
  const PW = W - ML - MR;
  const PH = H - MT - MB;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => value.toFixed(2);
  const xToPx = (x) => ML + ((x - XMIN) / (XMAX - XMIN)) * PW;
  const yToPx = (y) => MT + PH - ((y - YMIN) / (YMAX - YMIN)) * PH;

  const template = `
    <div class="veq-app">
      <div class="veq-stage">
        <svg id="veq-svg" class="veq-svg" viewBox="0 0 640 460" role="img"
          aria-label="方程 x²-(k+2)x+(2k+1)=0 对应的抛物线"></svg>
      </div>
      <div class="veq-controls">
        <label>k
          <input id="veq-k" type="range" min="-4" max="6" step="0.1" value="0">
          <output id="veq-k-out">0.0</output>
        </label>
      </div>
      <p class="veq-readout" id="veq-readout" aria-live="polite"></p>
      <div class="veq-presets" role="group" aria-label="示例">
        <button type="button" data-k="-2">k = -2</button>
        <button type="button" data-k="2">k = 2</button>
        <button type="button" data-k="0">k = 0</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#veq-svg");
    const kInput = root.querySelector("#veq-k");
    const kOut = root.querySelector("#veq-k-out");

    svg.appendChild(make("line", { x1: ML, y1: yToPx(0), x2: ML + PW, y2: yToPx(0), class: "veq-axis" }));
    svg.appendChild(make("line", { x1: xToPx(0), y1: MT, x2: xToPx(0), y2: MT + PH, class: "veq-axis" }));

    const curve = make("polyline", { class: "veq-curve" });
    svg.appendChild(curve);
    const rootA = make("circle", { r: 6, class: "veq-root" });
    const rootB = make("circle", { r: 6, class: "veq-root" });
    const labelA = make("text", { class: "veq-label", "text-anchor": "middle" });
    const labelB = make("text", { class: "veq-label", "text-anchor": "middle" });
    labelA.textContent = "α";
    labelB.textContent = "β";
    [rootA, rootB, labelA, labelB].forEach((node) => svg.appendChild(node));

    const update = () => {
      const k = Number.parseFloat(kInput.value) || 0;
      kInput.value = String(k);
      kOut.textContent = format(k);

      const b = k + 2;
      const c = 2 * k + 1;
      const disc = b * b - 4 * c;
      const sq = Math.sqrt(Math.max(0, disc));
      const r1 = (b - sq) / 2;
      const r2 = (b + sq) / 2;

      const pts = [];
      for (let i = 0; i <= 160; i += 1) {
        const x = XMIN + (i / 160) * (XMAX - XMIN);
        const y = x * x - b * x + c;
        pts.push(`${xToPx(x)},${yToPx(y)}`);
      }
      curve.setAttribute("points", pts.join(" "));

      const hasReal = disc >= 0;
      rootA.style.display = hasReal ? "" : "none";
      rootB.style.display = hasReal ? "" : "none";
      labelA.style.display = hasReal ? "" : "none";
      labelB.style.display = hasReal ? "" : "none";

      if (hasReal) {
        rootA.setAttribute("cx", xToPx(r1));
        rootA.setAttribute("cy", yToPx(0));
        rootB.setAttribute("cx", xToPx(r2));
        rootB.setAttribute("cy", yToPx(0));
        labelA.setAttribute("x", xToPx(r1));
        labelA.setAttribute("y", yToPx(0) + 24);
        labelB.setAttribute("x", xToPx(r2));
        labelB.setAttribute("y", yToPx(0) + 24);
      }

      const sumSq = k * k + 2;
      const near = Math.abs(sumSq - 6) < 0.11;
      root.querySelector("#veq-readout").dataset.hit = near ? "true" : "false";
      root.querySelector("#veq-readout").textContent =
        `k = ${format(k)}；α + β = ${format(b)}，αβ = ${format(c)}；` +
        `α² + β² = ${format(sumSq)}。` +
        (hasReal
          ? ` Δ = ${format(disc)}，有实数根。`
          : ` Δ = ${format(disc)}，没有实数根。`) +
        (near ? (hasReal ? " 满足平方和为 6。" : " 平方和是 6，但没有实数根，要舍去。") : "");
    };

    kInput.addEventListener("input", update);
    kInput.addEventListener("change", update);
    root.querySelectorAll("[data-k]").forEach((button) => {
      button.addEventListener("click", () => {
        kInput.value = button.dataset.k;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="vieta-extraneous"]').forEach(init);
})();
