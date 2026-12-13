(() => {
  "use strict";

  const MAX = 60;
  const CONDITIONS = [
    { divisor: 3, remainder: 2 },
    { divisor: 5, remainder: 3 },
    { divisor: 7, remainder: 2 },
  ];

  const template = `
    <div class="rm-app">
      <div class="rm-grid" id="rm-grid"></div>
      <div class="rm-legend">
        <span class="rm-legend-0">0 个条件</span>
        <span class="rm-legend-1">1 个</span>
        <span class="rm-legend-2">2 个</span>
        <span class="rm-legend-3">3 个</span>
      </div>
      <p class="rm-readout" id="rm-readout" aria-live="polite">点击数字，查看它满足几个条件。</p>
      <div class="rm-presets" role="group" aria-label="示例">
        <button type="button" data-n="2">2</button>
        <button type="button" data-n="8">8</button>
        <button type="button" data-n="23">23</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const grid = root.querySelector("#rm-grid");
    const readout = root.querySelector("#rm-readout");

    const describe = (n) => {
      const parts = CONDITIONS.map((condition) => {
        const quotient = Math.floor(n / condition.divisor);
        const remainder = n % condition.divisor;
        return `${n} ÷ ${condition.divisor} = ${quotient} … ${remainder}`;
      });
      return parts.join("；");
    };

    for (let n = 1; n <= MAX; n += 1) {
      const count = CONDITIONS.filter((condition) => n % condition.divisor === condition.remainder).length;
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = `rm-cell is-match-${count}`;
      cell.textContent = String(n);
      cell.dataset.n = String(n);
      cell.setAttribute("aria-label", `${n}，满足 ${count} 个条件`);
      cell.addEventListener("click", () => {
        readout.dataset.solved = count === CONDITIONS.length ? "true" : "false";
        readout.textContent =
          `n = ${n}：${describe(n)}。` +
          (count === CONDITIONS.length
            ? " 三个条件都满足。"
            : ` 满足 ${count} 个条件。`);
        grid.querySelectorAll(".rm-cell").forEach((item) => {
          item.classList.toggle("is-active", item === cell);
        });
      });
      grid.appendChild(cell);
    }

    root.querySelectorAll("[data-n]").forEach((button) => {
      button.addEventListener("click", () => {
        const cell = grid.querySelector(`[data-n="${button.dataset.n}"]`);
        if (cell) {
          cell.click();
        }
      });
    });
  };

  document.querySelectorAll('[data-viz="remainders"]').forEach(init);
})();
