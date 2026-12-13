(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const XMIN = -2;
  const XMAX = 6;
  const YMIN = -16;
  const YMAX = 10;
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

  const format = (value) => {
    const v = Math.abs(value) < 0.05 ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(1);
  };

  const xToPx = (x) => ML + ((x - XMIN) / (XMAX - XMIN)) * PW;
  const yToPx = (y) => MT + PH - ((y - YMIN) / (YMAX - YMIN)) * PH;
  const f = (x, a) => x * x - 2 * a * x + 1;

  const template = `
    <div class="qi-app">
      <div class="qi-stage">
        <svg id="qi-svg" class="qi-svg" viewBox="0 0 640 460" role="img"
          aria-label="函数 y=x²-2ax+1 在区间 0 到 2 上的最小值"></svg>
      </div>
      <div class="qi-controls">
        <label>参数 a
          <input id="qi-a" type="range" min="-1" max="4" step="0.1" value="0">
          <output id="qi-a-out">0.0</output>
        </label>
      </div>
      <p class="qi-readout" id="qi-readout" aria-live="polite"></p>
      <div class="qi-presets" role="group" aria-label="示例">
        <button type="button" data-a="-1">a = -1</button>
        <button type="button" data-a="2">a = 2</button>
        <button type="button" data-a="3">a = 3</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#qi-svg");
    const aInput = root.querySelector("#qi-a");
    const aOut = root.querySelector("#qi-a-out");

    svg.appendChild(make("rect", {
      x: xToPx(0),
      y: MT,
      width: xToPx(2) - xToPx(0),
      height: PH,
      class: "qi-interval",
    }));

    svg.appendChild(make("line", { x1: ML, y1: yToPx(0), x2: ML + PW, y2: yToPx(0), class: "qi-axis" }));
    svg.appendChild(make("line", { x1: xToPx(0), y1: MT, x2: xToPx(0), y2: MT + PH, class: "qi-axis" }));
    svg.appendChild(make("line", { x1: ML, y1: yToPx(-3), x2: ML + PW, y2: yToPx(-3), class: "qi-target" }));

    const targetLabel = make("text", { x: ML + PW - 4, y: yToPx(-3) - 8, class: "qi-small", "text-anchor": "end" });
    targetLabel.textContent = "y = -3";
    svg.appendChild(targetLabel);

    const curve = make("polyline", { class: "qi-curve" });
    svg.appendChild(curve);
    const minDot = make("circle", { r: 6, class: "qi-min-dot" });
    svg.appendChild(minDot);

    const update = () => {
      const a = Number.parseFloat(aInput.value) || 0;
      aInput.value = String(a);
      aOut.textContent = format(a);

      const pts = [];
      for (let i = 0; i <= 160; i += 1) {
        const x = XMIN + (i / 160) * (XMAX - XMIN);
        pts.push(`${xToPx(x)},${yToPx(f(x, a))}`);
      }
      curve.setAttribute("points", pts.join(" "));

      let minX;
      if (a < 0) minX = 0;
      else if (a > 2) minX = 2;
      else minX = a;
      const minY = f(minX, a);
      minDot.setAttribute("cx", xToPx(minX));
      minDot.setAttribute("cy", yToPx(minY));

      const hit = Math.abs(minY + 3) < 0.06;
      root.querySelector("#qi-readout").dataset.hit = hit ? "true" : "false";
      root.querySelector("#qi-readout").textContent =
        `a = ${format(a)}；对称轴 x = ${format(a)}；` +
        `在 0 ≤ x ≤ 2 上，最小值是 ${format(minY)}，` +
        `在 x = ${format(minX)} 处取得。` +
        (hit ? " 最小值正好是 -3。" : "");
    };

    aInput.addEventListener("input", update);
    aInput.addEventListener("change", update);
    root.querySelectorAll("[data-a]").forEach((button) => {
      button.addEventListener("click", () => {
        aInput.value = button.dataset.a;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="quadratic-interval-min"]').forEach(init);
})();
