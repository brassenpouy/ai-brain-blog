(() => {
  "use strict";

  const template = `
    <div class="cp-app">
      <div class="cp-head">
        <span id="cp-count">已选 0 个</span>
        <button type="button" id="cp-pick">随机取 51 个</button>
        <button type="button" id="cp-reset">重置</button>
      </div>
      <div class="cp-grid" id="cp-grid"></div>
      <p class="cp-readout" id="cp-readout" aria-live="polite">点击“随机取 51 个”，看看哪一对连续整数被同时选中。</p>
    </div>
  `;

  const pairs = [];
  for (let n = 1; n <= 100; n += 2) {
    pairs.push([n, n + 1]);
  }

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const grid = root.querySelector("#cp-grid");
    const count = root.querySelector("#cp-count");
    const readout = root.querySelector("#cp-readout");

    pairs.forEach(([a, b], index) => {
      const card = document.createElement("div");
      card.className = "cp-card";
      card.dataset.index = String(index);
      [a, b].forEach((value) => {
        const span = document.createElement("span");
        span.className = "cp-num";
        span.dataset.value = String(value);
        span.textContent = String(value);
        card.appendChild(span);
      });
      grid.appendChild(card);
    });

    const reset = () => {
      grid.querySelectorAll(".cp-num").forEach((span) => span.classList.remove("is-picked"));
      grid.querySelectorAll(".cp-card").forEach((card) => card.classList.remove("is-hit"));
      count.textContent = "已选 0 个";
      readout.dataset.hit = "false";
      readout.textContent = "点击“随机取 51 个”，看看哪一对连续整数被同时选中。";
    };

    const pick = () => {
      reset();
      const values = Array.from({ length: 100 }, (_, i) => i + 1);
      for (let i = values.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [values[i], values[j]] = [values[j], values[i]];
      }
      const selected = new Set(values.slice(0, 51));
      grid.querySelectorAll(".cp-num").forEach((span) => {
        if (selected.has(Number(span.dataset.value))) {
          span.classList.add("is-picked");
        }
      });

      let hit = null;
      for (const [a, b] of pairs) {
        if (selected.has(a) && selected.has(b)) {
          hit = [a, b];
          break;
        }
      }
      if (hit) {
        const card = grid.querySelector(`.cp-card[data-index="${pairs.findIndex(([a, b]) => a === hit[0] && b === hit[1])}"]`);
        if (card) {
          card.classList.add("is-hit");
        }
      }
      count.textContent = "已选 51 个";
      readout.dataset.hit = hit ? "true" : "false";
      readout.textContent = hit
        ? `同时选中了 ${hit[0]} 和 ${hit[1]}。它们是连续整数，最大公因数是 1，所以互质。`
        : "没有找到连续的一对，这不应该发生。";
    };

    root.querySelector("#cp-pick").addEventListener("click", pick);
    root.querySelector("#cp-reset").addEventListener("click", reset);
    reset();
  };

  document.querySelectorAll('[data-viz="coprime-pairs"]').forEach(init);
})();
