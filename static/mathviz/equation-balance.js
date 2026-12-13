(() => {
  "use strict";

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  const format = (value) => {
    const v = Object.is(value, -0) ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  };

  const template = `
    <div class="eq-equation" id="eq-equation"></div>
    <div class="eq-status" id="eq-status" aria-live="polite"></div>
    <div class="eq-scale" aria-hidden="true">
      <div class="eq-beam" id="eq-beam"></div>
      <div class="eq-pans">
        <section class="eq-pan eq-left">
          <div class="eq-pan-title">左盘</div>
          <div class="eq-items" id="eq-left-items"></div>
          <div class="eq-total" id="eq-left-total"></div>
        </section>
        <section class="eq-pan eq-right">
          <div class="eq-pan-title">右盘</div>
          <div class="eq-items" id="eq-right-items"></div>
          <div class="eq-total" id="eq-right-total"></div>
        </section>
      </div>
    </div>
    <div class="eq-controls">
      <label>x 试值
        <input id="eq-x" type="range" min="0" max="10" step="1" value="0">
        <output id="eq-x-out">0</output>
      </label>
      <label>a
        <input id="eq-a" type="number" inputmode="numeric" min="1" max="5" step="1" value="2">
      </label>
      <label>b
        <input id="eq-b" type="number" inputmode="numeric" min="0" max="12" step="1" value="3">
      </label>
      <label>c
        <input id="eq-c" type="number" inputmode="numeric" min="1" max="30" step="1" value="11">
      </label>
    </div>
    <div class="eq-steps" id="eq-steps"></div>
    <div class="eq-presets" role="group" aria-label="示例">
      <button type="button" data-preset="two">2x + 3 = 11</button>
      <button type="button" data-preset="three">3x + 2 = 14</button>
      <button type="button" data-preset="four">4x + 5 = 17</button>
      <button type="button" data-preset="one">x + 4 = 9</button>
    </div>
    <p class="eq-hint">天平的左右盘表示等号两边。对两边做同样的操作，天平仍然平衡。</p>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const $ = (selector) => root.querySelector(selector);
    const inputs = {
      x: $("#eq-x"),
      a: $("#eq-a"),
      b: $("#eq-b"),
      c: $("#eq-c"),
    };
    const beam = $("#eq-beam");

    const read = (input, min, max, fallback) => {
      const value = Number.parseInt(input.value, 10);
      return Number.isFinite(value) ? clamp(value, min, max) : fallback;
    };

    const makeX = () => {
      const node = document.createElement("span");
      node.className = "eq-x";
      node.textContent = "x";
      return node;
    };

    const makeUnit = () => {
      const node = document.createElement("span");
      node.className = "eq-unit";
      return node;
    };

    const renderItems = (container, xCount, unitCount) => {
      container.textContent = "";
      for (let i = 0; i < xCount; i += 1) {
        container.appendChild(makeX());
      }
      for (let i = 0; i < unitCount; i += 1) {
        container.appendChild(makeUnit());
      }
    };

    const update = () => {
      const x = read(inputs.x, 0, 10, 0);
      const a = read(inputs.a, 1, 5, 2);
      const b = read(inputs.b, 0, 12, 3);
      const c = read(inputs.c, 1, 30, 11);

      inputs.x.value = String(x);
      inputs.a.value = String(a);
      inputs.b.value = String(b);
      inputs.c.value = String(c);
      $("#eq-x-out").textContent = String(x);

      const left = a * x + b;
      const right = c;
      const balanced = left === right;

      const term = a === 1 ? "x" : `${a}x`;
      const leftExpr = b ? `${term} + ${b}` : term;
      $("#eq-equation").textContent = `${leftExpr} = ${c}`;

      renderItems($("#eq-left-items"), a, b);
      renderItems($("#eq-right-items"), 0, c);

      $("#eq-left-total").textContent = `${a}×${x} + ${b} = ${left}`;
      $("#eq-right-total").textContent = String(right);

      const solution = (c - b) / a;
      const exact =
        Number.isInteger(solution)
          ? format(solution)
          : `${c - b}/${a} ≈ ${format(solution)}`;

      let status;
      if (balanced) {
        status = `平衡：x = ${x} 是方程的解。`;
      } else if (solution < 0) {
        status = `未平衡。这个方程的解是 ${exact}，是负数；当前 x 滑块只演示非负值。`;
      } else if (!Number.isInteger(solution)) {
        status = `未平衡。精确解是 ${exact}，不是整数；当前 x 滑块只能取整数。`;
      } else if (solution > 10) {
        status = `未平衡。解是 x = ${solution}，超出了当前滑块的取值范围。`;
      } else {
        status = `未平衡：${left > right ? "左边重" : "右边重"}。试把 x 调到 ${solution}。`;
      }
      $("#eq-status").textContent = status;
      $("#eq-status").dataset.balanced = balanced ? "true" : "false";

      const diff = clamp((right - left) * 3, -9, 9);
      beam.style.setProperty("--eq-tilt", `${diff}deg`);

      const steps = [`${leftExpr} = ${c}`];
      if (b > 0) {
        steps.push(`${term} = ${c} - ${b} = ${c - b}`);
      }
      if (a === 1) {
        steps.push(`x = ${c - b}`);
      } else {
        steps.push(`x = ${c - b} ÷ ${a} = ${exact}`);
      }
      $("#eq-steps").innerHTML = steps.map((step) => `<p>${step}</p>`).join("");
    };

    Object.values(inputs).forEach((input) => {
      input.addEventListener("input", update);
      input.addEventListener("change", update);
    });

    const presets = {
      two: [4, 2, 3, 11],
      three: [4, 3, 2, 14],
      four: [3, 4, 5, 17],
      one: [5, 1, 4, 9],
    };

    root.querySelectorAll("[data-preset]").forEach((button) => {
      button.addEventListener("click", () => {
        const preset = presets[button.dataset.preset];
        if (!preset) {
          return;
        }
        [inputs.x.value, inputs.a.value, inputs.b.value, inputs.c.value] =
          preset.map(String);
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="equation-balance"]').forEach(init);
})();
