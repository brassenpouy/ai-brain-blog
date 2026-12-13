(() => {
  "use strict";

  const RATE_A = 1 / 10;
  const RATE_B = 1 / 15;
  const RATE_AB = RATE_A + RATE_B;
  const FIRST_DAYS = 3;
  const REMAIN = 1 - RATE_A * FIRST_DAYS;

  const format = (value) => {
    const v = Object.is(value, -0) ? 0 : value;
    return Number.isInteger(v) ? String(v) : String(Number(v.toFixed(3)));
  };

  const template = `
    <div class="wp-app">
      <div class="wp-head">
        <span>完成度</span>
        <strong id="wp-percent">30%</strong>
      </div>
      <div class="wp-track">
        <div class="wp-seg wp-base" id="wp-base"></div>
        <div class="wp-seg wp-coop" id="wp-coop"></div>
      </div>
      <div class="wp-legend">
        <span class="wp-legend-a">甲先做 3 天</span>
        <span class="wp-legend-b">两人合作</span>
      </div>
      <div class="wp-controls">
        <label>合作天数
          <input id="wp-time" type="range" min="0" max="5" step="0.1" value="0">
          <output id="wp-time-out">0 天</output>
        </label>
      </div>
      <p class="wp-readout" id="wp-readout" aria-live="polite"></p>
      <div class="wp-presets" role="group" aria-label="示例">
        <button type="button" data-time="0">0 天</button>
        <button type="button" data-time="2">2 天</button>
        <button type="button" data-time="4.2">4.2 天</button>
        <button type="button" data-time="5">5 天</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const timeInput = root.querySelector("#wp-time");
    const timeOut = root.querySelector("#wp-time-out");
    const base = root.querySelector("#wp-base");
    const coop = root.querySelector("#wp-coop");
    const percent = root.querySelector("#wp-percent");

    const update = () => {
      const time = Number.parseFloat(timeInput.value) || 0;
      timeInput.value = String(time);
      timeOut.textContent = `${format(time)} 天`;

      const baseWork = RATE_A * FIRST_DAYS;
      const coopWork = RATE_AB * time;
      const total = baseWork + coopWork;
      const done = total >= 1 - 1e-9;
      const coopPercent = Math.min(70, (coopWork / 1) * 100);

      base.style.width = "30%";
      coop.style.width = `${coopPercent}%`;
      percent.textContent = `${format(Math.min(100, total * 100))}%`;

      let text =
        `甲先做 ${FIRST_DAYS} 天完成 ${format(baseWork)}，剩 ${format(REMAIN)}；` +
        `两人合作每天完成 ${format(RATE_AB)}。`;
      if (done) {
        text += ` 合作 ${format(time)} 天后，总完成量达到 ${format(total)}，工程完成。`;
      } else {
        text += ` 合作 ${format(time)} 天后，总完成量是 ${format(total)}，还差 ${format(1 - total)}。`;
      }
      root.querySelector("#wp-readout").textContent = text;
      root.querySelector("#wp-readout").dataset.done = done ? "true" : "false";
    };

    timeInput.addEventListener("input", update);
    timeInput.addEventListener("change", update);

    root.querySelectorAll("[data-time]").forEach((button) => {
      button.addEventListener("click", () => {
        timeInput.value = button.dataset.time;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="work-progress"]').forEach(init);
})();
