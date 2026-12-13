(() => {
  "use strict";

  const solutions = [
    { a: 7, b: 42 },
    { a: 8, b: 24 },
    { a: 9, b: 18 },
    { a: 10, b: 15 },
  ];

  const gcd = (a, b) => {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      [a, b] = [b, a % b];
    }
    return a || 1;
  };

  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);

  const template = `
    <div class="uf-app">
    <div class="uf-bars">
      <div class="uf-row">
        <span class="uf-label">1/6</span>
        <div class="uf-bar uf-top"><span>1/6</span></div>
      </div>
      <div class="uf-row">
        <span class="uf-label">拆分</span>
        <div class="uf-bar uf-bottom">
          <span class="uf-seg uf-seg-a" id="uf-seg-a"></span>
          <span class="uf-seg uf-seg-b" id="uf-seg-b"></span>
        </div>
      </div>
    </div>
    <div class="uf-readout" id="uf-readout" aria-live="polite"></div>
    <div class="uf-presets" id="uf-presets" role="group" aria-label="解"></div>
    <div class="uf-actions">
      <button type="button" id="uf-prev">上一组</button>
      <button type="button" id="uf-next">下一组</button>
    </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const presets = root.querySelector("#uf-presets");
    const segA = root.querySelector("#uf-seg-a");
    const segB = root.querySelector("#uf-seg-b");
    const readout = root.querySelector("#uf-readout");
    let index = 0;

    solutions.forEach((solution, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `1/${solution.a} + 1/${solution.b}`;
      button.addEventListener("click", () => {
        index = i;
        render();
      });
      presets.appendChild(button);
    });

    const render = () => {
      const { a, b } = solutions[index];
      const l = lcm(a, b);
      const left = l / a;
      const right = l / b;

      segA.style.width = `${(6 / a) * 100}%`;
      segB.style.width = `${(6 / b) * 100}%`;
      segA.textContent = `1/${a}`;
      segB.textContent = `1/${b}`;

      readout.textContent =
        `1/${a} + 1/${b} = ${left}/${l} + ${right}/${l} = ` +
        `${left + right}/${l} = 1/6；` +
        `对应的因数对是 (${a - 6}) × (${b - 6}) = 36。`;

      presets.querySelectorAll("button").forEach((button, i) => {
        button.classList.toggle("is-active", i === index);
        button.setAttribute("aria-pressed", i === index ? "true" : "false");
      });
    };

    root.querySelector("#uf-prev").addEventListener("click", () => {
      index = (index - 1 + solutions.length) % solutions.length;
      render();
    });
    root.querySelector("#uf-next").addEventListener("click", () => {
      index = (index + 1) % solutions.length;
      render();
    });

    render();
  };

  document.querySelectorAll('[data-viz="unit-fraction"]').forEach(init);
})();
