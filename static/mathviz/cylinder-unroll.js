(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const TURNS = 4;
  const WIDTH = 180;
  const HEIGHT = 240;
  const LEFT = 270;
  const RIGHT = LEFT + WIDTH;
  const TOP = 90;
  const BOTTOM = TOP + HEIGHT;
  const CX = (LEFT + RIGHT) / 2;
  const R = WIDTH / 2;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const text = (x, y, value, className, anchor = "middle") => {
    const node = make("text", {
      x,
      y,
      class: className,
      "text-anchor": anchor,
    });
    node.textContent = value;
    return node;
  };

  const template = `
    <div class="cu-stage">
      <svg id="cu-svg" class="cu-svg" viewBox="0 0 720 420" role="img"
        aria-label="绕圆柱 4 圈的绳子展开成 4 个直角三角形"></svg>
    </div>
    <div class="cu-controls">
      <label>展开程度
        <input id="cu-range" type="range" min="0" max="100" step="1" value="0">
        <output id="cu-out">0%</output>
      </label>
      <button id="cu-toggle" type="button">展开</button>
    </div>
    <p class="cu-note" id="cu-note" aria-live="polite"></p>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#cu-svg");
    const range = root.querySelector("#cu-range");
    const out = root.querySelector("#cu-out");
    const toggle = root.querySelector("#cu-toggle");
    const note = root.querySelector("#cu-note");

    const cylinder = make("g", { class: "cu-cylinder" });
    const flat = make("g", { class: "cu-flat" });

    cylinder.appendChild(
      make("ellipse", {
        cx: CX,
        cy: BOTTOM,
        rx: R,
        ry: 22,
        class: "cu-body",
      })
    );
    cylinder.appendChild(
      make("rect", {
        x: LEFT,
        y: TOP,
        width: WIDTH,
        height: HEIGHT,
        class: "cu-body",
      })
    );
    cylinder.appendChild(
      make("ellipse", {
        cx: CX,
        cy: TOP,
        rx: R,
        ry: 22,
        class: "cu-body",
      })
    );
    cylinder.appendChild(
      make("line", {
        x1: LEFT,
        y1: TOP,
        x2: LEFT,
        y2: BOTTOM,
        class: "cu-cut",
      })
    );

    const spiral = [];
    const steps = 360;
    for (let i = 0; i <= steps; i += 1) {
      const p = i / steps;
      const theta = p * TURNS * Math.PI * 2;
      spiral.push(`${CX + R * Math.sin(theta)},${BOTTOM - p * HEIGHT}`);
    }
    cylinder.appendChild(
      make("polyline", {
        points: spiral.join(" "),
        class: "cu-rope",
      })
    );
    cylinder.appendChild(text(CX, 52, "圆柱：绳子绕 4 圈", "cu-title"));
    cylinder.appendChild(text(CX, 382, "4 圈 × 周长 4 cm", "cu-dim"));
    cylinder.appendChild(text(CX, 406, "拖动滑块，把侧面展开", "cu-hint"));

    flat.appendChild(
      make("rect", {
        x: LEFT,
        y: TOP,
        width: WIDTH,
        height: HEIGHT,
        class: "cu-flat-body",
      })
    );
    for (let i = 1; i < TURNS; i += 1) {
      const y = BOTTOM - (HEIGHT / TURNS) * i;
      flat.appendChild(
        make("line", {
          x1: LEFT,
          y1: y,
          x2: RIGHT,
          y2: y,
          class: "cu-grid",
        })
      );
    }
    for (let i = 0; i < TURNS; i += 1) {
      const y0 = BOTTOM - (HEIGHT / TURNS) * i;
      const y1 = y0 - HEIGHT / TURNS;
      flat.appendChild(
        make("line", {
          x1: LEFT,
          y1: y0,
          x2: RIGHT,
          y2: y1,
          class: "cu-diagonal",
        })
      );
    }
    flat.appendChild(text(CX, 52, "展开：4 个直角三角形", "cu-title"));
    flat.appendChild(text(CX, 382, "横向 4 cm", "cu-dim"));
    flat.appendChild(text(250, 210, "12 cm", "cu-dim", "middle"));
    flat.appendChild(text(478, 210, "每圈 3 cm", "cu-dim", "start"));
    flat.appendChild(text(CX, 290, "斜边 5 cm", "cu-accent"));
    flat.appendChild(text(CX, 406, "4 × 5 cm = 20 cm", "cu-hint"));

    svg.appendChild(cylinder);
    svg.appendChild(flat);

    const update = () => {
      const t = Number(range.value) / 100;
      out.textContent = `${range.value}%`;
      cylinder.setAttribute("opacity", String(1 - t));
      flat.setAttribute("opacity", String(t));
      toggle.textContent = t > 0.5 ? "卷回" : "展开";
      if (t <= 0.01) {
        note.textContent = "圆柱上的绳子绕 4 圈。展开后，每圈会变成一个直角三角形。";
      } else if (t >= 0.99) {
        note.textContent = "展开后：每圈水平 4 cm、竖直 3 cm，斜边 5 cm；4 圈总长 20 cm。";
      } else {
        note.textContent = "正在展开：绳子从圆柱表面变成长方形上的斜线，长度不变。";
      }
    };

    const animateTo = (target) => {
      const start = Number(range.value);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        range.value = String(target);
        update();
        return;
      }
      const started = performance.now();
      const duration = 650;
      const step = (now) => {
        const p = Math.min(1, (now - started) / duration);
        const value = start + (target - start) * p;
        range.value = String(Math.round(value));
        update();
        if (p < 1) {
          requestAnimationFrame(step);
        }
      };
      requestAnimationFrame(step);
    };

    range.addEventListener("input", update);
    toggle.addEventListener("click", () => {
      animateTo(Number(range.value) > 50 ? 0 : 100);
    });

    update();
  };

  document.querySelectorAll('[data-viz="cylinder-unroll"]').forEach(init);
})();
