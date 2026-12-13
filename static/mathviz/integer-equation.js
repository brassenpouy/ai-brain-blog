(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const XMIN = 1;
  const XMAX = 10;
  const YMIN = 1;
  const YMAX = 6;
  const X0 = 90;
  const X1 = 660;
  const Y0 = 70;
  const Y1 = 340;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const sx = (x) => X0 + ((x - XMIN) / (XMAX - XMIN)) * (X1 - X0);
  const sy = (y) => Y1 - ((y - YMIN) / (YMAX - YMIN)) * (Y1 - Y0);

  const template = `
    <div class="ie-app">
      <div class="ie-stage">
        <svg id="ie-svg" class="ie-svg" viewBox="0 0 720 420" role="img"
          aria-label="3x + 5y = 31 的整数格点"></svg>
      </div>
      <p class="ie-readout" id="ie-readout" aria-live="polite">点击一个格点，查看 3x + 5y 的值。</p>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#ie-svg");
    const readout = root.querySelector("#ie-readout");

    for (let x = XMIN; x <= XMAX; x += 1) {
      const px = sx(x);
      svg.appendChild(make("line", { x1: px, y1: Y0, x2: px, y2: Y1, class: "ie-grid" }));
      const label = make("text", { x: px, y: Y1 + 24, class: "ie-tick", "text-anchor": "middle" });
      label.textContent = String(x);
      svg.appendChild(label);
    }
    for (let y = YMIN; y <= YMAX; y += 1) {
      const py = sy(y);
      svg.appendChild(make("line", { x1: X0, y1: py, x2: X1, y2: py, class: "ie-grid" }));
      const label = make("text", { x: X0 - 16, y: py + 4, class: "ie-tick", "text-anchor": "end" });
      label.textContent = String(y);
      svg.appendChild(label);
    }

    const clipId = `ie-clip-${Math.random().toString(36).slice(2)}`;
    const defs = make("defs");
    const clip = make("clipPath", { id: clipId });
    clip.appendChild(make("rect", { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0 }));
    defs.appendChild(clip);
    svg.appendChild(defs);

    const line = make("line", {
      x1: sx(XMIN),
      y1: sy((31 - 3 * XMIN) / 5),
      x2: sx(XMAX),
      y2: sy((31 - 3 * XMAX) / 5),
      class: "ie-line",
      "clip-path": `url(#${clipId})`,
    });
    svg.appendChild(line);

    for (let x = XMIN; x <= XMAX; x += 1) {
      for (let y = YMIN; y <= YMAX; y += 1) {
        const value = 3 * x + 5 * y;
        const solution = value === 31;
        const point = make("circle", {
          cx: sx(x),
          cy: sy(y),
          r: solution ? 9 : 5,
          class: `ie-point ${solution ? "is-solution" : ""}`,
          tabindex: "0",
          role: "button",
          "aria-label": `x=${x}, y=${y}, 3x+5y=${value}`,
        });
        point.addEventListener("click", () => {
          readout.textContent = `x = ${x}，y = ${y}：3×${x} + 5×${y} = ${value}。` + (solution ? " 这是方程的解。" : "");
          readout.dataset.solution = solution ? "true" : "false";
        });
        point.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            point.dispatchEvent(new Event("click"));
          }
        });
        svg.appendChild(point);
      }
    }

    const xLabel = make("text", { x: (X0 + X1) / 2, y: 405, class: "ie-axis-label", "text-anchor": "middle" });
    xLabel.textContent = "x";
    svg.appendChild(xLabel);
    const yLabel = make("text", {
      x: 24,
      y: (Y0 + Y1) / 2,
      class: "ie-axis-label",
      "text-anchor": "middle",
      transform: `rotate(-90 24 ${(Y0 + Y1) / 2})`,
    });
    yLabel.textContent = "y";
    svg.appendChild(yLabel);
  };

  document.querySelectorAll('[data-viz="integer-equation"]').forEach(init);
})();
