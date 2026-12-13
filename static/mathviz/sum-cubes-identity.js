(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const MAX = 450;
  const W = 560;
  const BAR_X = 110;
  const BAR_W = 390;
  const LHS_Y = 80;
  const RHS_Y = 160;
  const BAR_H = 38;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => {
    const v = Math.abs(value) < 0.05 ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(1);
  };

  const template = `
    <div class="si-app">
      <div class="si-stage">
        <svg id="si-svg" class="si-svg" viewBox="0 0 560 240" role="img"
          aria-label="比较 a 的立方加 b 的立方加 c 的立方减 3abc 与因式分解后的值"></svg>
      </div>
      <div class="si-controls">
        <label>a <input id="si-a" type="range" min="0" max="6" step="1" value="2"><output id="si-a-out">2</output></label>
        <label>b <input id="si-b" type="range" min="0" max="6" step="1" value="3"><output id="si-b-out">3</output></label>
        <label>c <input id="si-c" type="range" min="0" max="6" step="1" value="4"><output id="si-c-out">4</output></label>
      </div>
      <p class="si-readout" id="si-readout" aria-live="polite"></p>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#si-svg");
    const inputs = {
      a: root.querySelector("#si-a"),
      b: root.querySelector("#si-b"),
      c: root.querySelector("#si-c"),
    };
    const outs = {
      a: root.querySelector("#si-a-out"),
      b: root.querySelector("#si-b-out"),
      c: root.querySelector("#si-c-out"),
    };

    svg.appendChild(make("line", { x1: BAR_X, y1: 40, x2: BAR_X, y2: 210, class: "si-axis" }));
    svg.appendChild(make("line", { x1: BAR_X + BAR_W, y1: 40, x2: BAR_X + BAR_W, y2: 210, class: "si-grid" }));

    const lhsBar = make("rect", { x: BAR_X, y: LHS_Y, height: BAR_H, rx: 6, class: "si-bar si-lhs" });
    const rhsBar = make("rect", { x: BAR_X, y: RHS_Y, height: BAR_H, rx: 6, class: "si-bar si-rhs" });
    svg.appendChild(lhsBar);
    svg.appendChild(rhsBar);

    const lhsLabel = make("text", { x: BAR_X - 12, y: LHS_Y + 25, class: "si-label", "text-anchor": "end" });
    const rhsLabel = make("text", { x: BAR_X - 12, y: RHS_Y + 25, class: "si-label", "text-anchor": "end" });
    lhsLabel.textContent = "原式";
    rhsLabel.textContent = "分解后";
    const lhsValue = make("text", { x: BAR_X + 10, y: LHS_Y - 8, class: "si-value" });
    const rhsValue = make("text", { x: BAR_X + 10, y: RHS_Y - 8, class: "si-value" });
    [lhsLabel, rhsLabel, lhsValue, rhsValue].forEach((node) => svg.appendChild(node));

    const update = () => {
      const a = Number.parseInt(inputs.a.value, 10);
      const b = Number.parseInt(inputs.b.value, 10);
      const c = Number.parseInt(inputs.c.value, 10);
      outs.a.textContent = String(a);
      outs.b.textContent = String(b);
      outs.c.textContent = String(c);

      const lhs = a ** 3 + b ** 3 + c ** 3 - 3 * a * b * c;
      const sum = a + b + c;
      const factor = a * a + b * b + c * c - a * b - b * c - c * a;
      const rhs = sum * factor;

      const scale = Math.max(0, Math.min(1, lhs / MAX));
      lhsBar.setAttribute("width", BAR_W * scale);
      rhsBar.setAttribute("width", BAR_W * Math.max(0, Math.min(1, rhs / MAX)));
      lhsValue.textContent = format(lhs);
      rhsValue.textContent = format(rhs);

      root.querySelector("#si-readout").textContent =
        `a = ${a}，b = ${b}，c = ${c}；` +
        `a³+b³+c³-3abc = ${format(lhs)}；` +
        `(a+b+c)(a²+b²+c²-ab-bc-ca) = ${format(rhs)}。`;
    };

    Object.values(inputs).forEach((input) => {
      input.addEventListener("input", update);
      input.addEventListener("change", update);
    });

    update();
  };

  document.querySelectorAll('[data-viz="sum-cubes-identity"]').forEach(init);
})();
