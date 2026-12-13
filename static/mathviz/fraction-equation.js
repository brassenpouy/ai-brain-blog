(() => {
  "use strict";

  const steps = [
    {
      label: "原方程",
      expr: "(x + 1)/2 - (2x - 1)/3 = 1",
      note: "分母是 2 和 3，最小公倍数是 6。",
    },
    {
      label: "去分母",
      expr: "3(x + 1) - 2(2x - 1) = 6",
      note: "两边同乘 6：第一项乘 3，第二项乘 2，右边 1 乘 6。",
    },
    {
      label: "展开",
      expr: "3x + 3 - 4x + 2 = 6",
      note: "注意 -2(2x - 1) 展开为 -4x + 2，负号要乘到括号里。",
    },
    {
      label: "合并同类项",
      expr: "-x + 5 = 6",
      note: "3x - 4x = -x，3 + 2 = 5。",
    },
    {
      label: "移项",
      expr: "-x = 1",
      note: "两边同时减 5。",
    },
    {
      label: "系数化为 1",
      expr: "x = -1",
      note: "两边同时乘 -1。",
    },
  ];

  const template = `
    <div class="fe-app">
      <div class="fe-stage">
        <div class="fe-counter" id="fe-counter">1 / 6</div>
        <div class="fe-equation" id="fe-equation"></div>
        <p class="fe-note" id="fe-note"></p>
      </div>
      <div class="fe-controls">
        <button type="button" id="fe-prev">上一步</button>
        <input id="fe-range" type="range" min="0" max="5" step="1" value="0" aria-label="步骤">
        <button type="button" id="fe-next">下一步</button>
      </div>
      <ol class="fe-steps" id="fe-steps"></ol>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const range = root.querySelector("#fe-range");
    const equation = root.querySelector("#fe-equation");
    const note = root.querySelector("#fe-note");
    const counter = root.querySelector("#fe-counter");
    const list = root.querySelector("#fe-steps");

    steps.forEach((step, index) => {
      const item = document.createElement("li");
      item.textContent = `${index + 1}. ${step.label}`;
      item.addEventListener("click", () => {
        range.value = String(index);
        render();
      });
      list.appendChild(item);
    });

    const render = () => {
      const index = Number.parseInt(range.value, 10) || 0;
      const step = steps[index];
      equation.textContent = step.expr;
      note.textContent = step.note;
      counter.textContent = `${index + 1} / ${steps.length}`;
      list.querySelectorAll("li").forEach((item, i) => {
        item.classList.toggle("is-active", i === index);
        item.setAttribute("aria-current", i === index ? "step" : "false");
      });
    };

    range.addEventListener("input", render);
    range.addEventListener("change", render);
    root.querySelector("#fe-prev").addEventListener("click", () => {
      range.value = String(Math.max(0, Number(range.value) - 1));
      render();
    });
    root.querySelector("#fe-next").addEventListener("click", () => {
      range.value = String(Math.min(steps.length - 1, Number(range.value) + 1));
      render();
    });

    render();
  };

  document.querySelectorAll('[data-viz="fraction-equation"]').forEach(init);
})();
