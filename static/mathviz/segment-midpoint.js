(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const MIN = -6;
  const MAX = 16;
  const X0 = 60;
  const X1 = 660;
  const Y = 110;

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
    <div class="sm-app">
    <div class="sm-stage">
      <svg id="sm-svg" class="sm-svg" viewBox="0 0 720 230" role="img"
        aria-label="线段 AB 上及直线上的点 C，M、N 分别是 AC、BC 的中点"></svg>
    </div>
    <div class="sm-controls">
      <label>C 的位置
        <input id="sm-c" type="range" min="-6" max="16" step="0.5" value="4">
        <output id="sm-c-out">4</output>
      </label>
    </div>
    <p class="sm-readout" id="sm-readout" aria-live="polite"></p>
    <div class="sm-presets" role="group" aria-label="示例">
      <button type="button" data-c="4">C 在 A、B 之间</button>
      <button type="button" data-c="-4">C 在 A 左侧</button>
      <button type="button" data-c="13">C 在 B 右侧</button>
    </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#sm-svg");
    const cInput = root.querySelector("#sm-c");
    const cOut = root.querySelector("#sm-c-out");

    svg.appendChild(
      make("line", {
        x1: X0 - 30,
        y1: Y,
        x2: X1 + 30,
        y2: Y,
        class: "sm-axis",
      })
    );

    for (let value = -5; value <= 15; value += 5) {
      const x = mapX(value);
      svg.appendChild(
        make("line", {
          x1: x,
          y1: Y - 6,
          x2: x,
          y2: Y + 6,
          class: "sm-tick",
        })
      );
      const label = make("text", {
        x,
        y: Y + 28,
        class: "sm-tick-label",
        "text-anchor": "middle",
      });
      label.textContent = String(value);
      svg.appendChild(label);
    }

    const mnLine = make("line", {
      x1: 0,
      y1: Y - 26,
      x2: 0,
      y2: Y - 26,
      class: "sm-mn",
    });
    const aPoint = make("circle", { r: 7, cy: Y, class: "sm-point sm-a" });
    const bPoint = make("circle", { r: 7, cy: Y, class: "sm-point sm-b" });
    const cPoint = make("circle", { r: 7, cy: Y, class: "sm-point sm-c" });
    const mPoint = make("circle", { r: 5, cy: Y, class: "sm-point sm-mn-point" });
    const nPoint = make("circle", { r: 5, cy: Y, class: "sm-point sm-mn-point" });

    const labels = {};
    ["A", "B", "C", "M", "N"].forEach((key) => {
      const text = make("text", {
        y: key === "C" ? Y - 50 : Y + 48,
        class: "sm-label",
        "text-anchor": "middle",
      });
      text.textContent = key;
      labels[key] = text;
      svg.appendChild(text);
    });

    [mnLine, aPoint, bPoint, cPoint, mPoint, nPoint].forEach((node) => {
      svg.appendChild(node);
    });

    const update = () => {
      const c = Number.parseFloat(cInput.value) || 0;
      cInput.value = String(c);
      cOut.textContent = format(c);

      const m = c / 2;
      const n = (10 + c) / 2;
      const mn = n - m;

      aPoint.setAttribute("cx", mapX(0));
      bPoint.setAttribute("cx", mapX(10));
      cPoint.setAttribute("cx", mapX(c));
      mPoint.setAttribute("cx", mapX(m));
      nPoint.setAttribute("cx", mapX(n));

      labels.A.setAttribute("x", mapX(0));
      labels.B.setAttribute("x", mapX(10));
      labels.C.setAttribute("x", mapX(c));
      labels.M.setAttribute("x", mapX(m));
      labels.N.setAttribute("x", mapX(n));

      mnLine.setAttribute("x1", mapX(m));
      mnLine.setAttribute("x2", mapX(n));

      const cRelation =
        c < 0 ? "C 在 A 的左侧" : c > 10 ? "C 在 B 的右侧" : "C 在 A、B 之间";
      root.querySelector("#sm-readout").textContent =
        `A = 0，B = 10，C = ${format(c)}（${cRelation}）；` +
        `M = ${format(m)}，N = ${format(n)}；MN = ${format(mn)}，` +
        `AC = ${format(Math.abs(c))}，BC = ${format(Math.abs(10 - c))}。`;
    };

    cInput.addEventListener("input", update);
    cInput.addEventListener("change", update);

    root.querySelectorAll("[data-c]").forEach((button) => {
      button.addEventListener("click", () => {
        cInput.value = button.dataset.c;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="segment-midpoint"]').forEach(init);
})();
