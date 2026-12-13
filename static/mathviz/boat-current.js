(() => {
  "use strict";

  const DOWN = 18;
  const UP = 12;
  const MAX_TIME = 12;

  const format = (value) => {
    const v = Object.is(value, -0) ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(1).replace(/\.0$/, "");
  };

  const template = `
    <div class="bc-app">
      <div class="bc-head">
        <span>顺水 18 km/h</span>
        <span>逆水 12 km/h</span>
      </div>
      <div class="bc-bars">
        <div class="bc-row">
          <span>顺水</span>
          <div class="bc-track"><div class="bc-bar bc-bar-down" id="bc-down"></div></div>
          <em id="bc-down-time"></em>
        </div>
        <div class="bc-row">
          <span>逆水</span>
          <div class="bc-track"><div class="bc-bar bc-bar-up" id="bc-up"></div></div>
          <em id="bc-up-time"></em>
        </div>
        <div class="bc-row bc-row-total">
          <span>合计</span>
          <div class="bc-track"><div class="bc-bar bc-bar-total" id="bc-total"></div><div class="bc-target"></div></div>
          <em id="bc-total-time"></em>
        </div>
      </div>
      <div class="bc-controls">
        <label>A、B 的距离 d
          <input id="bc-d" type="range" min="20" max="80" step="0.1" value="40">
          <output id="bc-d-out">40 km</output>
        </label>
      </div>
      <p class="bc-readout" id="bc-readout" aria-live="polite"></p>
      <div class="bc-presets" role="group" aria-label="示例">
        <button type="button" data-d="36">36 km</button>
        <button type="button" data-d="57.6">57.6 km</button>
        <button type="button" data-d="72">72 km</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const dInput = root.querySelector("#bc-d");
    const dOut = root.querySelector("#bc-d-out");
    const downBar = root.querySelector("#bc-down");
    const upBar = root.querySelector("#bc-up");
    const totalBar = root.querySelector("#bc-total");

    const update = () => {
      const d = Number.parseFloat(dInput.value) || 20;
      dInput.value = String(d);
      dOut.textContent = `${format(d)} km`;

      const down = d / DOWN;
      const up = d / UP;
      const total = down + up;

      downBar.style.width = `${Math.min(100, (down / MAX_TIME) * 100)}%`;
      upBar.style.width = `${Math.min(100, (up / MAX_TIME) * 100)}%`;
      totalBar.style.width = `${Math.min(100, (total / MAX_TIME) * 100)}%`;
      root.querySelector("#bc-down-time").textContent = `${format(down)} h`;
      root.querySelector("#bc-up-time").textContent = `${format(up)} h`;
      root.querySelector("#bc-total-time").textContent = `${format(total)} h`;

      const solved = Math.abs(total - 8) < 0.01;
      const readout = root.querySelector("#bc-readout");
      readout.dataset.solved = solved ? "true" : "false";
      readout.textContent =
        `d = ${format(d)} km：顺水时间 ${format(d)} ÷ 18 = ${format(down)} h，` +
        `逆水时间 ${format(d)} ÷ 12 = ${format(up)} h，合计 ${format(total)} h。` +
        (solved ? " 合计正好是 8 小时，所以 A、B 相距 57.6 km。" : " 目标是合计 8 小时。");
    };

    dInput.addEventListener("input", update);
    dInput.addEventListener("change", update);
    root.querySelectorAll("[data-d]").forEach((button) => {
      button.addEventListener("click", () => {
        dInput.value = button.dataset.d;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="boat-current"]').forEach(init);
})();
