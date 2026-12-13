(() => {
  "use strict";

  const template = `
    <div class="ps-app">
      <div class="ps-cards">
        <div class="ps-card">
          <div class="ps-card-title">每人 3 个</div>
          <div class="ps-value" id="ps-a">23</div>
          <div class="ps-note">还剩 8 个</div>
        </div>
        <div class="ps-card">
          <div class="ps-card-title">每人 5 个</div>
          <div class="ps-value" id="ps-b">19</div>
          <div class="ps-note">还差 6 个</div>
        </div>
      </div>
      <div class="ps-bars">
        <div class="ps-bar-row"><span>方案 A</span><div class="ps-track"><div class="ps-bar ps-bar-a" id="ps-bar-a"></div></div></div>
        <div class="ps-bar-row"><span>方案 B</span><div class="ps-track"><div class="ps-bar ps-bar-b" id="ps-bar-b"></div></div></div>
      </div>
      <div class="ps-controls">
        <label>学生人数 n
          <input id="ps-n" type="range" min="1" max="12" step="1" value="5">
          <output id="ps-n-out">5</output>
        </label>
      </div>
      <p class="ps-readout" id="ps-readout" aria-live="polite"></p>
      <div class="ps-presets" role="group" aria-label="示例">
        <button type="button" data-n="5">n = 5</button>
        <button type="button" data-n="7">n = 7</button>
        <button type="button" data-n="9">n = 9</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const nInput = root.querySelector("#ps-n");
    const nOut = root.querySelector("#ps-n-out");
    const barA = root.querySelector("#ps-bar-a");
    const barB = root.querySelector("#ps-bar-b");

    const update = () => {
      const n = Number.parseInt(nInput.value, 10) || 1;
      nInput.value = String(n);
      nOut.textContent = String(n);

      const applesA = 3 * n + 8;
      const applesB = 5 * n - 6;
      const max = Math.max(applesA, applesB, 1);
      const same = applesA === applesB;

      root.querySelector("#ps-a").textContent = String(applesA);
      root.querySelector("#ps-b").textContent = String(applesB);
      barA.style.width = `${(applesA / max) * 100}%`;
      barB.style.width = `${(applesB / max) * 100}%`;

      const readout = root.querySelector("#ps-readout");
      readout.dataset.solved = same ? "true" : "false";
      readout.textContent =
        `n = ${n}：每人 3 个，苹果总数是 3×${n}+8 = ${applesA}；` +
        `每人 5 个，苹果总数是 5×${n}-6 = ${applesB}。` +
        (same
          ? " 两种分法对应同一堆苹果，所以 n = 7，苹果有 29 个。"
          : ` 两个总数相差 ${Math.abs(applesA - applesB)} 个，还不是同一堆苹果。`);
    };

    nInput.addEventListener("input", update);
    nInput.addEventListener("change", update);

    root.querySelectorAll("[data-n]").forEach((button) => {
      button.addEventListener("click", () => {
        nInput.value = button.dataset.n;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="surplus-shortage"]').forEach(init);
})();
