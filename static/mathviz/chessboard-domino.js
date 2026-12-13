(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const N = 8;
  const CELL = 44;
  const X0 = 104;
  const Y0 = 54;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const template = `
    <div class="cb-app">
      <div class="cb-stage">
        <svg id="cb-svg" class="cb-svg" viewBox="0 0 560 460" role="img"
          aria-label="8 乘 8 棋盘去掉两个角格后的黑白染色"></svg>
      </div>
      <div class="cb-controls">
        <button type="button" data-mode="opposite">去掉对角两格</button>
        <button type="button" data-mode="adjacent">去掉相邻两格</button>
      </div>
      <p class="cb-readout" id="cb-readout" aria-live="polite"></p>
      <div class="cb-legend">
        <span><i class="cb-mini cb-mini-dark"></i>黑格</span>
        <span><i class="cb-mini cb-mini-light"></i>白格</span>
        <span>每块 1×2 骨牌盖 1 黑 + 1 白</span>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#cb-svg");
    const readout = root.querySelector("#cb-readout");
    let mode = "opposite";

    const cellNodes = [];
    const removedMarks = [];

    for (let r = 0; r < N; r += 1) {
      for (let c = 0; c < N; c += 1) {
        const rect = make("rect", {
          x: X0 + c * CELL,
          y: Y0 + r * CELL,
          width: CELL,
          height: CELL,
          class: `cb-cell ${(r + c) % 2 === 0 ? "cb-dark" : "cb-light"}`,
        });
        svg.appendChild(rect);
        cellNodes.push({ r, c, node: rect });
      }
    }

    const border = make("rect", {
      x: X0,
      y: Y0,
      width: N * CELL,
      height: N * CELL,
      class: "cb-border",
    });
    svg.appendChild(border);

    ["opposite", "adjacent"].forEach((m) => {
      const g = make("g", { class: "cb-removed", "data-mode": m });
      const positions = m === "opposite" ? [[0, 0], [7, 7]] : [[0, 0], [0, 7]];
      positions.forEach(([r, c]) => {
        const x = X0 + c * CELL;
        const y = Y0 + r * CELL;
        const rect = make("rect", { x, y, width: CELL, height: CELL, class: "cb-removed-cell" });
        const l1 = make("line", { x1: x + 9, y1: y + 9, x2: x + CELL - 9, y2: y + CELL - 9, class: "cb-x" });
        const l2 = make("line", { x1: x + CELL - 9, y1: y + 9, x2: x + 9, y2: y + CELL - 9, class: "cb-x" });
        g.appendChild(rect);
        g.appendChild(l1);
        g.appendChild(l2);
      });
      svg.appendChild(g);
      removedMarks.push(g);
    });

    const update = () => {
      removedMarks.forEach((g) => {
        g.style.display = g.dataset.mode === mode ? "" : "none";
      });

      const removed = mode === "opposite" ? [[0, 0], [7, 7]] : [[0, 0], [0, 7]];
      const removedSet = new Set(removed.map(([r, c]) => `${r},${c}`));
      let dark = 0;
      let light = 0;
      cellNodes.forEach(({ r, c, node }) => {
        const isRemoved = removedSet.has(`${r},${c}`);
        node.classList.toggle("cb-is-removed", isRemoved);
        if (!isRemoved) {
          if ((r + c) % 2 === 0) dark += 1;
          else light += 1;
        }
      });

      const impossible = dark !== light;
      readout.dataset.impossible = impossible ? "true" : "false";
      readout.textContent =
        (mode === "opposite" ? "去掉对角两格：" : "去掉相邻两格：") +
        `剩下 ${dark} 个黑格、${light} 个白格。` +
        (impossible
          ? " 每块骨牌必须盖一黑一白，数量不相等，所以不可能铺满。"
          : " 黑白数量相等，但这只是必要条件，不能据此断定一定能铺。");
    };

    root.querySelectorAll("[data-mode]").forEach((button) => {
      button.addEventListener("click", () => {
        mode = button.dataset.mode;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="chessboard-domino"]').forEach(init);
})();
