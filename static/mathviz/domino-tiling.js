(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const CW = 48;
  const CH = 48;
  const MAX_N = 8;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const generate = (n) => {
    const results = [];
    const board = Array.from({ length: 2 }, () => new Array(n).fill(false));

    const rec = (x, placed) => {
      while (x < n && board[0][x] && board[1][x]) {
        x += 1;
      }
      if (x >= n) {
        results.push(placed.slice());
        return;
      }

      if (!board[0][x] && !board[1][x]) {
        board[0][x] = true;
        board[1][x] = true;
        placed.push({ x, y: 0, dir: "v" });
        rec(x + 1, placed);
        placed.pop();
        board[0][x] = false;
        board[1][x] = false;

        if (x + 1 < n && !board[0][x + 1] && !board[1][x + 1]) {
          board[0][x] = true;
          board[0][x + 1] = true;
          board[1][x] = true;
          board[1][x + 1] = true;
          placed.push({ x, y: 0, dir: "h" });
          placed.push({ x, y: 1, dir: "h" });
          rec(x + 2, placed);
          placed.pop();
          placed.pop();
          board[0][x] = false;
          board[0][x + 1] = false;
          board[1][x] = false;
          board[1][x + 1] = false;
        }
      }
    };

    rec(0, []);
    return results;
  };

  const template = `
    <div class="dt-app">
      <div class="dt-stage">
        <svg id="dt-svg" class="dt-svg" viewBox="0 0 560 240" role="img"
          aria-label="用 1×2 骨牌铺满 2×n 的棋盘"></svg>
      </div>
      <div class="dt-controls">
        <label>棋盘宽度 n
          <input id="dt-n" type="range" min="1" max="8" step="1" value="5">
          <output id="dt-n-out">5</output>
        </label>
      </div>
      <p class="dt-readout" id="dt-readout" aria-live="polite"></p>
      <div class="dt-presets" role="group" aria-label="切换铺法">
        <button type="button" id="dt-prev">上一种</button>
        <button type="button" id="dt-next">下一种</button>
        <button type="button" id="dt-random">随机一种</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#dt-svg");
    const nInput = root.querySelector("#dt-n");
    const nOut = root.querySelector("#dt-n-out");
    const prev = root.querySelector("#dt-prev");
    const next = root.querySelector("#dt-next");
    const random = root.querySelector("#dt-random");

    let tilings = [];
    let current = 0;
    let n = 5;

    const render = () => {
      while (svg.firstChild) {
        svg.removeChild(svg.firstChild);
      }

      const width = n * CW;
      const height = 2 * CH;
      const x0 = (560 - width) / 2;
      const y0 = (240 - height) / 2;

      const board = make("rect", {
        x: x0,
        y: y0,
        width,
        height,
        rx: 8,
        class: "dt-board",
      });
      svg.appendChild(board);

      for (let i = 1; i < n; i += 1) {
        svg.appendChild(make("line", {
          x1: x0 + i * CW,
          y1: y0,
          x2: x0 + i * CW,
          y2: y0 + height,
          class: "dt-grid",
        }));
      }
      svg.appendChild(make("line", {
        x1: x0,
        y1: y0 + CH,
        x2: x0 + width,
        y2: y0 + CH,
        class: "dt-grid",
      }));

      const tiling = tilings[current] || [];
      tiling.forEach((d) => {
        const rect = make("rect", {
          x: x0 + d.x * CW + 4,
          y: y0 + d.y * CH + 4,
          width: (d.dir === "v" ? 1 : 2) * CW - 8,
          height: (d.dir === "v" ? 2 : 1) * CH - 8,
          rx: 7,
          class: `dt-domino ${d.dir === "v" ? "dt-vertical" : "dt-horizontal"}`,
        });
        svg.appendChild(rect);
      });

      const status = tilings.length ? `${current + 1} / ${tilings.length}` : "0 / 0";
      root.querySelector("#dt-readout").textContent =
        `n = ${n}，共 ${tilings.length} 种铺法；当前是第 ${status} 种。` +
        ` f(n) = f(n-1) + f(n-2)。`;
      prev.disabled = current <= 0;
      next.disabled = current >= tilings.length - 1;
    };

    const rebuild = () => {
      n = Number.parseInt(nInput.value, 10) || 1;
      nOut.textContent = String(n);
      tilings = generate(n);
      current = 0;
      render();
    };

    nInput.addEventListener("input", rebuild);
    nInput.addEventListener("change", rebuild);
    prev.addEventListener("click", () => {
      current = Math.max(0, current - 1);
      render();
    });
    next.addEventListener("click", () => {
      current = Math.min(tilings.length - 1, current + 1);
      render();
    });
    random.addEventListener("click", () => {
      current = Math.floor(Math.random() * tilings.length);
      render();
    });

    rebuild();
  };

  document.querySelectorAll('[data-viz="domino-tiling"]').forEach(init);
})();
