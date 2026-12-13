(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const CX = 380;
  const MAXW = 240;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => {
    const v = Object.is(value, -0) ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  };

  const template = `
    <div class="ns-app">
      <div class="ns-controls">
        <label>x 的值
          <input id="ns-x" type="range" min="-3" max="3" step="1" value="-2">
          <output id="ns-x-out">-2</output>
        </label>
      </div>
      <svg id="ns-svg" class="ns-svg" viewBox="0 0 720 230" role="img"
        aria-label="四个含负号和平方的式子的值"></svg>
      <p class="ns-readout" id="ns-readout" aria-live="polite"></p>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#ns-svg");
    const xInput = root.querySelector("#ns-x");
    const xOut = root.querySelector("#ns-x-out");

    svg.appendChild(
      make("line", {
        x1: CX,
        y1: 24,
        x2: CX,
        y2: 202,
        class: "ns-axis",
      })
    );

    const rows = [
      { expr: "-x²", note: "先平方，再取负", y: 52 },
      { expr: "(-x)²", note: "负号在括号里", y: 92 },
      { expr: "-(-x)²", note: "先算 (-x)²，再取负", y: 132 },
      { expr: "(-x²)²", note: "先算 -x²，再平方", y: 172 },
    ];

    rows.forEach((row) => {
      const label = make("text", {
        x: 20,
        y: row.y + 4,
        class: "ns-label",
      });
      label.textContent = row.expr;
      svg.appendChild(label);
      const note = make("text", {
        x: 20,
        y: row.y + 22,
        class: "ns-note",
      });
      note.textContent = row.note;
      svg.appendChild(note);
      row.bar = make("rect", {
        x: CX,
        y: row.y - 8,
        width: 0,
        height: 16,
        rx: 3,
        class: "ns-bar",
      });
      row.valueText = make("text", {
        x: 700,
        y: row.y + 4,
        class: "ns-value",
        "text-anchor": "end",
      });
      svg.appendChild(row.bar);
      svg.appendChild(row.valueText);
    });

    const update = () => {
      const x = Number.parseFloat(xInput.value) || 0;
      xInput.value = String(x);
      xOut.textContent = format(x);

      const values = [-(x ** 2), (-x) ** 2, -((-x) ** 2), (-(x ** 2)) ** 2];
      const maxAbs = Math.max(1, ...values.map((v) => Math.abs(v)));

      rows.forEach((row, i) => {
        const value = values[i];
        const width = (Math.abs(value) / maxAbs) * MAXW;
        const negative = value < 0;
        row.bar.setAttribute("x", negative ? CX - width : CX);
        row.bar.setAttribute("width", width);
        row.bar.setAttribute("class", `ns-bar ${negative ? "is-negative" : "is-positive"}`);
        row.valueText.textContent = format(value);
      });

      root.querySelector("#ns-readout").textContent =
        `x = ${format(x)}：-x² = ${format(values[0])}，` +
        `(-x)² = ${format(values[1])}，` +
        `-(-x)² = ${format(values[2])}，` +
        `(-x²)² = ${format(values[3])}。` +
        `负号在括号外时，先平方再取负；在括号里时，先取相反数再平方。`;
    };

    xInput.addEventListener("input", update);
    xInput.addEventListener("change", update);
    update();
  };

  document.querySelectorAll('[data-viz="negative-square"]').forEach(init);
})();
