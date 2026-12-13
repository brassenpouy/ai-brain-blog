(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const MIN = -4;
  const MAX = 5;
  const X0 = 60;
  const X1 = 660;
  const Y = 130;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const mapX = (value) => X0 + ((value - MIN) / (MAX - MIN)) * (X1 - X0);

  const format = (value) => {
    const v = Object.is(value, -0) ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(1);
  };

  const template = `
    <div class="ae-app">
      <div class="ae-stage">
        <svg id="ae-svg" class="ae-svg" viewBox="0 0 720 230" role="img"
          aria-label="数轴上 x 到 -1 和 2 的距离"></svg>
      </div>
      <div class="ae-controls">
        <label>x 的值
          <input id="ae-x" type="range" min="-4" max="5" step="0.5" value="0">
          <output id="ae-x-out">0</output>
        </label>
      </div>
      <p class="ae-readout" id="ae-readout" aria-live="polite"></p>
      <div class="ae-presets" role="group" aria-label="示例">
        <button type="button" data-x="-2">x = -2</button>
        <button type="button" data-x="0">x = 0</button>
        <button type="button" data-x="3">x = 3</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#ae-svg");
    const xInput = root.querySelector("#ae-x");
    const xOut = root.querySelector("#ae-x-out");

    svg.appendChild(
      make("line", {
        x1: X0 - 30,
        y1: Y,
        x2: X1 + 30,
        y2: Y,
        class: "ae-axis",
      })
    );

    for (let value = MIN; value <= MAX; value += 1) {
      const x = mapX(value);
      svg.appendChild(
        make("line", {
          x1: x,
          y1: Y - 6,
          x2: x,
          y2: Y + 6,
          class: "ae-tick",
        })
      );
      const label = make("text", {
        x,
        y: Y + 30,
        class: "ae-tick-label",
        "text-anchor": "middle",
      });
      label.textContent = String(value);
      svg.appendChild(label);
    }

    const barB = make("line", { class: "ae-dist ae-dist-b" });
    const barA = make("line", { class: "ae-dist ae-dist-a" });
    const labelB = make("text", { class: "ae-dist-label ae-label-b", "text-anchor": "middle" });
    const labelA = make("text", { class: "ae-dist-label ae-label-a", "text-anchor": "middle" });

    const bPoint = make("circle", { r: 7, cy: Y, class: "ae-point ae-b" });
    const aPoint = make("circle", { r: 7, cy: Y, class: "ae-point ae-a" });
    const xPoint = make("circle", { r: 7, cy: Y, class: "ae-point ae-x" });

    const labels = {};
    ["B", "A", "X"].forEach((key) => {
      const text = make("text", {
        y: Y - 18,
        class: "ae-point-label",
        "text-anchor": "middle",
      });
      text.textContent = key;
      labels[key] = text;
      svg.appendChild(text);
    });

    [barB, barA, labelB, labelA, bPoint, aPoint, xPoint].forEach((node) => {
      svg.appendChild(node);
    });

    const update = () => {
      const x = Number.parseFloat(xInput.value) || 0;
      xInput.value = String(x);
      xOut.textContent = format(x);

      const xb = Math.abs(x + 1);
      const xa = Math.abs(x - 2);
      const total = xb + xa;

      bPoint.setAttribute("cx", mapX(-1));
      aPoint.setAttribute("cx", mapX(2));
      xPoint.setAttribute("cx", mapX(x));
      labels.B.setAttribute("x", mapX(-1));
      labels.A.setAttribute("x", mapX(2));
      labels.X.setAttribute("x", mapX(x));

      const drawBar = (bar, label, target, value, y, distance) => {
        const x1 = mapX(x);
        const x2 = mapX(target);
        bar.setAttribute("x1", x1);
        bar.setAttribute("x2", x2);
        bar.setAttribute("y1", y);
        bar.setAttribute("y2", y);
        bar.setAttribute("opacity", value < 0.01 ? "0" : "1");
        label.setAttribute("x", (x1 + x2) / 2);
        label.setAttribute("y", y - 8);
        label.textContent = distance;
        label.setAttribute("opacity", value < 0.01 ? "0" : "1");
      };

      drawBar(barB, labelB, -1, xb, 88, `|x+1| = ${format(xb)}`);
      drawBar(barA, labelA, 2, xa, 62, `|x-2| = ${format(xa)}`);

      const relation =
        total === 5 ? "等于 5，x 是方程的解" : total < 5 ? "小于 5" : "大于 5";
      root.querySelector("#ae-readout").textContent =
        `x = ${format(x)}：|x+1| = ${format(xb)}，|x-2| = ${format(xa)}，` +
        `两段距离之和 = ${format(total)}，${relation}。`;
      root.querySelector("#ae-readout").dataset.solved = total === 5 ? "true" : "false";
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

  document.querySelectorAll('[data-viz="absolute-equation"]').forEach(init);
})();
