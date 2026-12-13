(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const MAXN = 20;
  const W = 640;
  const H = 360;
  const ML = 54;
  const MR = 24;
  const MT = 28;
  const MB = 42;
  const PW = W - ML - MR;
  const PH = H - MT - MB;
  const YMAX = 2.05;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => value.toFixed(3);

  const template = `
    <div class="rsq-app">
      <div class="rsq-stage">
        <svg id="rsq-svg" class="rsq-svg" viewBox="0 0 640 360" role="img"
          aria-label="1 除以 n 的平方的前 n 项和，以及上界 2"></svg>
      </div>
      <div class="rsq-controls">
        <label>n
          <input id="rsq-n" type="range" min="1" max="20" step="1" value="10">
          <output id="rsq-n-out">10</output>
        </label>
      </div>
      <p class="rsq-readout" id="rsq-readout" aria-live="polite"></p>
      <div class="rsq-presets" role="group" aria-label="示例">
        <button type="button" data-n="5">n = 5</button>
        <button type="button" data-n="10">n = 10</button>
        <button type="button" data-n="20">n = 20</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#rsq-svg");
    const nInput = root.querySelector("#rsq-n");
    const nOut = root.querySelector("#rsq-n-out");

    const xAt = (k) => ML + ((k - 0.5) / MAXN) * PW;
    const yAt = (v) => MT + PH - (v / YMAX) * PH;

    svg.appendChild(make("line", {
      x1: ML,
      y1: MT + PH,
      x2: ML + PW,
      y2: MT + PH,
      class: "rsq-axis",
    }));
    svg.appendChild(make("line", {
      x1: ML,
      y1: MT,
      x2: ML,
      y2: MT + PH,
      class: "rsq-axis",
    }));

    [0, 1, 2].forEach((v) => {
      const y = yAt(v);
      svg.appendChild(make("line", {
        x1: ML - 8,
        y1: y,
        x2: ML + PW,
        y2: y,
        class: v === 2 ? "rsq-bound" : "rsq-grid",
      }));
      const label = make("text", {
        x: ML - 12,
        y: y + 4,
        class: "rsq-tick",
        "text-anchor": "end",
      });
      label.textContent = String(v);
      svg.appendChild(label);
    });

    const boundLabel = make("text", {
      x: ML + PW - 4,
      y: yAt(2) - 8,
      class: "rsq-bound-label",
      "text-anchor": "end",
    });
    boundLabel.textContent = "上界 2";
    svg.appendChild(boundLabel);

    const bars = [];
    for (let k = 1; k <= MAXN; k += 1) {
      const bar = make("rect", {
        x: xAt(k) - 8,
        y: yAt(1 / (k * k)),
        width: 16,
        height: yAt(0) - yAt(1 / (k * k)),
        class: "rsq-bar",
      });
      bars.push(bar);
      svg.appendChild(bar);
      if (k === 1 || k % 5 === 0) {
        const label = make("text", {
          x: xAt(k),
          y: MT + PH + 24,
          class: "rsq-tick",
          "text-anchor": "middle",
        });
        label.textContent = String(k);
        svg.appendChild(label);
      }
    }

    const sumLine = make("polyline", { class: "rsq-sum" });
    svg.appendChild(sumLine);

    const update = () => {
      const n = Number.parseInt(nInput.value, 10) || 1;
      nInput.value = String(n);
      nOut.textContent = String(n);

      let sum = 0;
      const points = [];
      bars.forEach((bar, index) => {
        const k = index + 1;
        bar.classList.toggle("rsq-active", k <= n);
        bar.classList.toggle("rsq-future", k > n);
        if (k <= n) {
          sum += 1 / (k * k);
          points.push(`${xAt(k)},${yAt(sum)}`);
        }
      });
      sumLine.setAttribute("points", points.join(" "));

      root.querySelector("#rsq-readout").textContent =
        n === 1
          ? `S(1) = 1；1 < 2。`
          : `S(${n}) = ${format(sum)}；` +
            `2 - 1/${n} = ${format(2 - 1 / n)}；` +
            `S(${n}) < 2 - 1/${n} < 2。`;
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

  document.querySelectorAll('[data-viz="reciprocal-squares"]').forEach(init);
})();
