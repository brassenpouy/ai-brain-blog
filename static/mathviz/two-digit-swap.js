(() => {
  "use strict";

  const template = `
    <div class="dn-app">
      <div class="dn-cards">
        <div class="dn-card">
          <div class="dn-card-title">原数</div>
          <div class="dn-digits"><span id="dn-original-tens">4</span><span id="dn-original-units">1</span></div>
          <div class="dn-value" id="dn-original-value">41</div>
        </div>
        <div class="dn-plus">+</div>
        <div class="dn-card">
          <div class="dn-card-title">交换后</div>
          <div class="dn-digits"><span id="dn-swapped-tens">1</span><span id="dn-swapped-units">4</span></div>
          <div class="dn-value" id="dn-swapped-value">14</div>
        </div>
        <div class="dn-equals">=</div>
        <div class="dn-sum" id="dn-sum">55</div>
      </div>
      <div class="dn-controls">
        <label>个位数字 x
          <input id="dn-x" type="range" min="1" max="6" step="1" value="1">
          <output id="dn-x-out">1</output>
        </label>
      </div>
      <p class="dn-readout" id="dn-readout" aria-live="polite"></p>
      <div class="dn-presets" role="group" aria-label="示例">
        <button type="button" data-x="1">x = 1</button>
        <button type="button" data-x="4">x = 4</button>
        <button type="button" data-x="6">x = 6</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const xInput = root.querySelector("#dn-x");
    const xOut = root.querySelector("#dn-x-out");

    const update = () => {
      const units = Number.parseInt(xInput.value, 10) || 1;
      const tens = units + 3;
      const original = 10 * tens + units;
      const swapped = 10 * units + tens;
      const sum = original + swapped;

      xInput.value = String(units);
      xOut.textContent = String(units);
      root.querySelector("#dn-original-tens").textContent = String(tens);
      root.querySelector("#dn-original-units").textContent = String(units);
      root.querySelector("#dn-swapped-tens").textContent = String(units);
      root.querySelector("#dn-swapped-units").textContent = String(tens);
      root.querySelector("#dn-original-value").textContent = String(original);
      root.querySelector("#dn-swapped-value").textContent = String(swapped);
      root.querySelector("#dn-sum").textContent = String(sum);

      const solved = sum === 121;
      const readout = root.querySelector("#dn-readout");
      readout.dataset.solved = solved ? "true" : "false";
      readout.textContent =
        `个位 x = ${units}，十位 x + 3 = ${tens}；` +
        `原数 = 10 × ${tens} + ${units} = ${original}，` +
        `交换后 = 10 × ${units} + ${tens} = ${swapped}；` +
        `和 = ${original} + ${swapped} = ${sum}。` +
        (solved ? " 和是 121，原数是 74。" : "");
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

  document.querySelectorAll('[data-viz="two-digit-swap"]').forEach(init);
})();
