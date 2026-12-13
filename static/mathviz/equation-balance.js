(() => {
  "use strict";

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  const format = (value) => {
    const v = Object.is(value, -0) ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  };

  const term = (coef) => {
    if (coef === 1) {
      return "x";
    }
    if (coef === -1) {
      return "-x";
    }
    return `${coef}x`;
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
      <label>左 x 系数
        <input id="eq-a" type="number" inputmode="numeric" min="0" max="5" step="1" value="3">
      </label>
      <label>左常数
        <input id="eq-b" type="number" inputmode="numeric" min="0" max="12" step="1" value="5">
      </label>
      <label>右 x 系数
        <input id="eq-c" type="number" inputmode="numeric" min="0" max="5" step="1" value="2">
      </label>
      <label>右常数
        <input id="eq-d" type="number" inputmode="numeric" min="0" max="12" step="1" value="9">
      </label>
    </div>
    <div class="eq-steps" id="eq-steps"></div>
    <div class="eq-presets" role="group" aria-label="示例">
      <button type="button" data-preset="three-two">3x + 5 = 2x + 9</button>
      <button type="button" data-preset="two-one">2x + 3 = x + 7</button>
      <button type="button" data-preset="one-two">x + 4 = 2x + 1</button>
      <button type="button" data-preset="four-two">4x + 1 = 2x + 9</button>
    </div>
    <p class="eq-hint">移项的本质是等式两边同加或同减；合并同类项是把 x 项和常数分别合并。</p>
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
      d: $("#eq-d"),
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

    const expr = (coef, constant) => {
      const xPart = coef === 0 ? "" : term(coef);
      const cPart = constant === 0 ? "" : String(constant);
      if (!xPart) {
        return cPart || "0";
      }
      if (!cPart) {
        return xPart;
      }
      return `${xPart} + ${cPart}`;
    };

    const update = () => {
      const x = read(inputs.x, 0, 10, 0);
      const a = read(inputs.a, 0, 5, 3);
      const b = read(inputs.b, 0, 12, 5);
      const c = read(inputs.c, 0, 5, 2);
      const d = read(inputs.d, 0, 12, 9);

      inputs.x.value = String(x);
      inputs.a.value = String(a);
      inputs.b.value = String(b);
      inputs.c.value = String(c);
      inputs.d.value = String(d);
      $("#eq-x-out").textContent = String(x);

      const left = a * x + b;
      const right = c * x + d;
      const balanced = left === right;
      const leftExpr = expr(a, b);
      const rightExpr = expr(c, d);

      $("#eq-equation").textContent = `${leftExpr} = ${rightExpr}`;
      renderItems($("#eq-left-items"), a, b);
      renderItems($("#eq-right-items"), c, d);
      $("#eq-left-total").textContent = `${a}×${x} + ${b} = ${left}`;
      $("#eq-right-total").textContent = `${c}×${x} + ${d} = ${right}`;

      const coef = a - c;
      const constant = d - b;
      let status;

      if (coef === 0) {
        status =
          constant === 0
            ? "两边完全一样：x 取任意值都平衡，这是恒等式。"
            : "x 项抵消后，两边常数不同：这个方程无解。";
      } else {
        const solution = constant / coef;
        const exact = Number.isInteger(solution)
          ? String(solution)
          : `${constant}/${coef} ≈ ${format(solution)}`;

        if (balanced) {
          status = `平衡：x = ${x} 是方程的解。`;
        } else if (solution < 0) {
          status = `未平衡。解是 ${exact}，是负数；当前 x 滑块只演示非负值。`;
        } else if (!Number.isInteger(solution)) {
          status = `未平衡。精确解是 ${exact}，不是整数；当前 x 滑块只能取整数。`;
        } else if (solution > 10) {
          status = `未平衡。解是 x = ${solution}，超出了当前滑块的取值范围。`;
        } else {
          status = `未平衡：${left > right ? "左边重" : "右边重"}。试把 x 调到 ${solution}。`;
        }
      }

      $("#eq-status").textContent = status;
      $("#eq-status").dataset.balanced = balanced ? "true" : "false";

      const diff = clamp((right - left) * 3, -9, 9);
      beam.style.setProperty("--eq-tilt", `${diff}deg`);

      const steps = [`${leftExpr} = ${rightExpr}`];
      steps.push(`移项：${term(a)} - ${term(c)} = ${d} - ${b}`);
      steps.push(`合并同类项：(${a} - ${c})x = ${d} - ${b}`);
      if (coef === 0) {
        steps.push(constant === 0 ? "0 = 0，恒等式" : `0 = ${constant}，无解`);
      } else if (coef === 1) {
        steps.push(`x = ${format(constant)}`);
      } else if (coef === -1) {
        steps.push(`x = ${format(-constant)}`);
      } else {
        steps.push(`x = ${constant} / ${coef} = ${format(constant / coef)}`);
      }
      $("#eq-steps").innerHTML = steps.map((step) => `<p>${step}</p>`).join("");
    };

    Object.values(inputs).forEach((input) => {
      input.addEventListener("input", update);
      input.addEventListener("change", update);
    });

    const presets = {
      "three-two": [4, 3, 5, 2, 9],
      "two-one": [4, 2, 3, 1, 7],
      "one-two": [3, 1, 4, 2, 1],
      "four-two": [4, 4, 1, 2, 9],
    };

    root.querySelectorAll("[data-preset]").forEach((button) => {
      button.addEventListener("click", () => {
        const preset = presets[button.dataset.preset];
        if (!preset) {
          return;
        }
        [
          inputs.x.value,
          inputs.a.value,
          inputs.b.value,
          inputs.c.value,
          inputs.d.value,
        ] = preset.map(String);
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="equation-balance"]').forEach(init);
})();
