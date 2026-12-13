(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const MIN = -5;
  const MAX = 5;
  const W = 720;
  const H = 190;
  const X0 = 40;
  const X1 = 680;

  const format = (value) => {
    const v = Object.is(value, -0) ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(1);
  };

  const mapX = (value) => X0 + ((value - MIN) / (MAX - MIN)) * (X1 - X0);

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const template = `
    <div class="nl-controls">
      <label class="nl-a-control">A
        <input id="nl-a" type="range" min="-5" max="5" step="0.1" value="-2.5">
        <output id="nl-a-out">-2.5</output>
      </label>
      <label class="nl-b-control">B
        <input id="nl-b" type="range" min="-5" max="5" step="0.1" value="1.5">
        <output id="nl-b-out">1.5</output>
      </label>
    </div>
    <svg id="nl-svg" class="nl-svg" viewBox="0 0 720 190" role="img" aria-label="有理数数轴"></svg>
    <div class="nl-results" aria-live="polite">
      <p id="nl-order"></p>
      <p id="nl-abs"></p>
      <p id="nl-distance"></p>
    </div>
    <div class="nl-presets" role="group" aria-label="示例">
      <button type="button" data-preset="opposite">-2.5 与 1.5</button>
      <button type="button" data-preset="negative">-3 与 -1</button>
      <button type="button" data-preset="zero">0 与 2.5</button>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const $ = (selector) => root.querySelector(selector);
    const svg = $("#nl-svg");
    const aInput = $("#nl-a");
    const bInput = $("#nl-b");
    const aOut = $("#nl-a-out");
    const bOut = $("#nl-b-out");

    const axis = make("line", {
      x1: X0 - 10,
      y1: 95,
      x2: X1 + 10,
      y2: 95,
      class: "nl-axis",
    });
    svg.appendChild(axis);

    svg.appendChild(
      make("polygon", {
        points: `${X1 + 12},95 ${X1},90 ${X1},100`,
        class: "nl-arrow",
      })
    );
    svg.appendChild(
      make("polygon", {
        points: `${X0 - 12},95 ${X0},90 ${X0},100`,
        class: "nl-arrow",
      })
    );

    for (let value = MIN; value <= MAX; value += 1) {
      const x = mapX(value);
      svg.appendChild(
        make("line", {
          x1: x,
          y1: value === 0 ? 80 : 88,
          x2: x,
          y2: value === 0 ? 110 : 102,
          class: value === 0 ? "nl-zero" : "nl-tick",
        })
      );
      const label = make("text", {
        x,
        y: 124,
        class: "nl-tick-label",
        "text-anchor": "middle",
      });
      label.textContent = String(value);
      svg.appendChild(label);
    }

    const aPoint = make("circle", {
      r: 7,
      cy: 95,
      class: "nl-point nl-point-a",
    });
    const bPoint = make("circle", {
      r: 7,
      cy: 95,
      class: "nl-point nl-point-b",
    });
    const aLabel = make("text", {
      y: 66,
      class: "nl-point-label nl-label-a",
      "text-anchor": "middle",
    });
    aLabel.textContent = "A";
    const bLabel = make("text", {
      y: 156,
      class: "nl-point-label nl-label-b",
      "text-anchor": "middle",
    });
    bLabel.textContent = "B";

    svg.appendChild(aPoint);
    svg.appendChild(bPoint);
    svg.appendChild(aLabel);
    svg.appendChild(bLabel);

    const update = () => {
      const a = Number.parseFloat(aInput.value);
      const b = Number.parseFloat(bInput.value);
      aOut.textContent = format(a);
      bOut.textContent = format(b);

      const ax = mapX(a);
      const bx = mapX(b);
      aPoint.setAttribute("cx", ax);
      bPoint.setAttribute("cx", bx);
      aLabel.setAttribute("x", ax);
      bLabel.setAttribute("x", bx);

      const order =
        a === b
          ? "A 与 B 重合"
          : a < b
            ? "A 在 B 的左边，所以 A < B"
            : "A 在 B 的右边，所以 A > B";
      $("#nl-order").textContent = `A = ${format(a)}，B = ${format(b)}；${order}。`;
      $("#nl-abs").textContent =
        `|A| = ${format(Math.abs(a))}，|B| = ${format(Math.abs(b))}；` +
        `A 的相反数是 ${format(-a)}，B 的相反数是 ${format(-b)}。`;
      $("#nl-distance").textContent =
        `A 与 B 的距离是 |A - B| = ${format(Math.abs(a - b))}。`;
    };

    const presets = {
      opposite: [-2.5, 1.5],
      negative: [-3, -1],
      zero: [0, 2.5],
    };

    [aInput, bInput].forEach((input) => {
      input.addEventListener("input", update);
      input.addEventListener("change", update);
    });

    root.querySelectorAll("[data-preset]").forEach((button) => {
      button.addEventListener("click", () => {
        const preset = presets[button.dataset.preset];
        if (!preset) {
          return;
        }
        aInput.value = String(preset[0]);
        bInput.value = String(preset[1]);
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="number-line"]').forEach(init);
})();
