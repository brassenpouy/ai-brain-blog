(() => {
  "use strict";

  const COST = 100;
  const MAX = 200;

  const format = (value) => {
    const v = Object.is(value, -0) ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(1).replace(/\.0$/, "");
  };

  const template = `
    <div class="dp-app">
      <div class="dp-bars">
        <div class="dp-row"><span>标价</span><div class="dp-track"><div class="dp-bar dp-bar-list" id="dp-list"></div></div><em id="dp-list-value"></em></div>
        <div class="dp-row"><span>售价</span><div class="dp-track"><div class="dp-bar dp-bar-sale" id="dp-sale"></div></div><em id="dp-sale-value"></em></div>
        <div class="dp-row"><span>进价</span><div class="dp-track"><div class="dp-bar dp-bar-cost" id="dp-cost"></div></div><em>100 元</em></div>
      </div>
      <div class="dp-controls">
        <label>标价
          <input id="dp-x" type="range" min="120" max="200" step="1" value="130">
          <output id="dp-x-out">130 元</output>
        </label>
      </div>
      <p class="dp-readout" id="dp-readout" aria-live="polite"></p>
      <div class="dp-presets" role="group" aria-label="示例">
        <button type="button" data-x="130">130 元</button>
        <button type="button" data-x="150">150 元</button>
        <button type="button" data-x="180">180 元</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const xInput = root.querySelector("#dp-x");
    const xOut = root.querySelector("#dp-x-out");
    const listBar = root.querySelector("#dp-list");
    const saleBar = root.querySelector("#dp-sale");
    const costBar = root.querySelector("#dp-cost");

    const update = () => {
      const x = Number.parseFloat(xInput.value) || 120;
      xInput.value = String(x);
      xOut.textContent = `${format(x)} 元`;

      const sale = 0.8 * x;
      const profit = sale - COST;
      const profitRate = (profit / COST) * 100;

      listBar.style.width = `${(x / MAX) * 100}%`;
      saleBar.style.width = `${(sale / MAX) * 100}%`;
      costBar.style.width = `${(COST / MAX) * 100}%`;
      root.querySelector("#dp-list-value").textContent = `${format(x)} 元`;
      root.querySelector("#dp-sale-value").textContent = `${format(sale)} 元`;

      const solved = Math.abs(profitRate - 20) < 0.05;
      const readout = root.querySelector("#dp-readout");
      readout.dataset.solved = solved ? "true" : "false";
      readout.textContent =
        `标价 ${format(x)} 元，八折售价 ${format(sale)} 元；` +
        `利润 = ${format(sale)} - 100 = ${format(profit)} 元，` +
        `利润率 = ${format(profit)} ÷ 100 = ${format(profitRate)}%。` +
        (solved ? " 利润率正好是 20%，标价是 150 元。" : " 目标是利润率 20%。");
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

  document.querySelectorAll('[data-viz="discount-profit"]').forEach(init);
})();
