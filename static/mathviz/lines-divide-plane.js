(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const W = 620;
  const H = 420;
  const X0 = 310;
  const LINES = [
    { m: -1.4, y: 80 },
    { m: -1.0, y: 150 },
    { m: -0.7, y: 220 },
    { m: -0.35, y: 290 },
    { m: 0.3, y: 340 },
    { m: 0.65, y: 120 },
    { m: 1.0, y: 250 },
    { m: 1.4, y: 320 },
  ];

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const template = `
    <div class="ld-app">
      <div class="ld-stage">
        <svg id="ld-svg" class="ld-svg" viewBox="0 0 620 420" role="img"
          aria-label="n 条一般位置直线把平面分成的区域"></svg>
      </div>
      <div class="ld-controls">
        <label>直线条数 n
          <input id="ld-n" type="range" min="1" max="8" step="1" value="5">
          <output id="ld-n-out">5</output>
        </label>
      </div>
      <p class="ld-readout" id="ld-readout" aria-live="polite"></p>
      <div class="ld-presets" role="group" aria-label="示例">
        <button type="button" data-n="3">n = 3</button>
        <button type="button" data-n="5">n = 5</button>
        <button type="button" data-n="8">n = 8</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#ld-svg");
    const nInput = root.querySelector("#ld-n");
    const nOut = root.querySelector("#ld-n-out");

    const lineNodes = LINES.map(() => make("line", { class: "ld-line" }));
    const dotNodes = LINES.map(() => make("circle", { r: 4, class: "ld-dot" }));

    const bg = make("rect", {
      x: 6,
      y: 6,
      width: W - 12,
      height: H - 12,
      rx: 10,
      class: "ld-bg",
    });
    svg.appendChild(bg);
    lineNodes.forEach((node) => svg.appendChild(node));
    dotNodes.forEach((node) => svg.appendChild(node));

    const yAt = (line, x) => line.m * (x - X0) + line.y;
    const intersect = (a, b) => {
      const x = (b.y - a.y + a.m * X0 - b.m * X0) / (a.m - b.m);
      return [x, yAt(a, x)];
    };

    const update = () => {
      const n = Number.parseInt(nInput.value, 10) || 1;
      nInput.value = String(n);
      nOut.textContent = String(n);

      lineNodes.forEach((node, index) => {
        if (index >= n) {
          node.style.display = "none";
          return;
        }
        node.style.display = "";
        node.classList.toggle("ld-last", index === n - 1);
        node.setAttribute("x1", 0);
        node.setAttribute("y1", yAt(LINES[index], 0));
        node.setAttribute("x2", W);
        node.setAttribute("y2", yAt(LINES[index], W));
      });

      dotNodes.forEach((node) => {
        node.style.display = "none";
      });
      if (n >= 2) {
        for (let i = 0; i < n - 1; i += 1) {
          const [x, y] = intersect(LINES[n - 1], LINES[i]);
          if (x >= 0 && x <= W && y >= 0 && y <= H) {
            const dot = dotNodes[i];
            dot.style.display = "";
            dot.setAttribute("cx", x);
            dot.setAttribute("cy", y);
          }
        }
      }

      const regions = (n * (n + 1)) / 2 + 1;
      root.querySelector("#ld-readout").textContent =
        `n = ${n}；最多分成 ${regions} 部分。` +
        ` 第 ${n} 条线与前 ${n - 1} 条线相交，被分成 ${n} 段，多出 ${n} 个区域。`;
    };

    nInput.addEventListener("input", update);
    nInput.addEventListener("change", update);
    root.querySelectorAll("[data-n]").forEach((button) => {
      button.addEventListener("click", () => {
        nInput.value = button.dataset.n;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="lines-divide-plane"]').forEach(init);
})();
