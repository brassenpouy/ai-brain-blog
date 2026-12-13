(() => {
  "use strict";

  const template = `
    <div class="tsq-app">
      <div class="tsq-input-row">
        <label>要检查的整数 N
          <input id="tsq-n" type="number" min="0" step="1" value="2023">
        </label>
        <div class="tsq-presets" role="group" aria-label="示例">
          <button type="button" data-n="2023">2023</button>
          <button type="button" data-n="2022">2022</button>
          <button type="button" data-n="2021">2021</button>
          <button type="button" data-n="2020">2020</button>
        </div>
      </div>
      <div class="tsq-grid" id="tsq-grid" role="img" aria-label="两个平方数模 4 的可能结果"></div>
      <p class="tsq-readout" id="tsq-readout" aria-live="polite"></p>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const input = root.querySelector("#tsq-n");
    const grid = root.querySelector("#tsq-grid");

    const cells = [];
    for (let x = 0; x < 4; x += 1) {
      for (let y = 0; y < 4; y += 1) {
        const sx = (x * x) % 4;
        const sy = (y * y) % 4;
        const cell = document.createElement("div");
        cell.className = "tsq-cell";
        cell.innerHTML = `<span>${x}² + ${y}²</span><strong>${(sx + sy) % 4}</strong>`;
        grid.appendChild(cell);
        cells.push({ node: cell, value: (sx + sy) % 4 });
      }
    }

    const update = () => {
      let n = Number.parseInt(input.value, 10);
      if (!Number.isFinite(n) || n < 0) {
        n = 0;
      }
      input.value = String(n);
      const mod = n % 4;

      cells.forEach(({ node, value }) => {
        node.classList.toggle("tsq-hit", value === mod);
      });

      root.querySelector("#tsq-readout").dataset.impossible = mod === 3 ? "true" : "false";
      root.querySelector("#tsq-readout").textContent =
        `N = ${n}，N mod 4 = ${mod}。` +
        `平方数 mod 4 只能是 0 或 1，所以 x²+y² mod 4 只能是 0、1、2。` +
        (mod === 3
          ? " 3 不在可能结果里，因此不能写成两个整数平方和。"
          : " 这个 N 在 mod 4 这一关能过，但这还不保证一定能写成两个平方和。");
    };

    input.addEventListener("input", update);
    input.addEventListener("change", update);
    root.querySelectorAll("[data-n]").forEach((button) => {
      button.addEventListener("click", () => {
        input.value = button.dataset.n;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="two-squares-mod4"]').forEach(init);
})();
