(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const OX = 80;
  const OY = 320;
  const SCALE = 18;
  const PERIMETER = 24;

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
    <div class="rt-app">
      <div class="rt-stage">
        <svg id="rt-svg" class="rt-svg" viewBox="0 0 520 380" role="img"
          aria-label="直角三角形的两条直角边和斜边"></svg>
      </div>
      <div class="rt-controls">
        <label>直角边 a
          <input id="rt-a" type="range" min="1" max="13" step="1" value="4">
          <output id="rt-a-out">4</output>
        </label>
      </div>
      <p class="rt-readout" id="rt-readout" aria-live="polite"></p>
      <div class="rt-presets" role="group" aria-label="示例">
        <button type="button" data-a="6">a = 6</button>
        <button type="button" data-a="7">a = 7</button>
        <button type="button" data-a="8">a = 8</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#rt-svg");
    const aInput = root.querySelector("#rt-a");
    const aOut = root.querySelector("#rt-a-out");

    const triangle = make("polygon", { class: "rt-triangle" });
    const rightAngle = make("path", {
      d: `M ${OX} ${OY - 16} h 16 v 16`,
      class: "rt-right-angle",
    });
    const labelA = make("text", { class: "rt-label rt-label-a", "text-anchor": "middle" });
    const labelB = make("text", { class: "rt-label rt-label-b", "text-anchor": "middle" });
    const labelC = make("text", { class: "rt-label rt-label-c", "text-anchor": "middle" });
    svg.appendChild(triangle);
    svg.appendChild(rightAngle);
    [labelA, labelB, labelC].forEach((node) => svg.appendChild(node));

    const update = () => {
      const a = Number.parseInt(aInput.value, 10) || 1;
      const b = PERIMETER - 10 - a;
      const c = Math.sqrt(a * a + b * b);
      const area = (a * b) / 2;
      const perimeter = a + b + c;
      const solved = Math.abs(c - 10) < 1e-9;

      aInput.value = String(a);
      aOut.textContent = String(a);

      const bx = OX + a * SCALE;
      const by = OY;
      const tx = OX;
      const ty = OY - b * SCALE;
      triangle.setAttribute("points", `${OX},${OY} ${bx},${by} ${tx},${ty}`);

      labelA.setAttribute("x", (OX + bx) / 2);
      labelA.setAttribute("y", OY + 26);
      labelA.textContent = `a = ${a}`;
      labelB.setAttribute("x", OX - 43);
      labelB.setAttribute("y", (OY + ty) / 2 + 5);
      labelB.textContent = `b = ${b}`;
      const mx = (bx + tx) / 2;
      const my = (by + ty) / 2;
      const dx = bx - tx;
      const dy = by - ty;
      const len = Math.hypot(dx, dy) || 1;
      const offset = 58;
      labelC.setAttribute("x", mx + (dy / len) * offset);
      labelC.setAttribute("y", my - (dx / len) * offset + 5);
      labelC.textContent = `c = ${format(c)}`;

      const readout = root.querySelector("#rt-readout");
      readout.dataset.solved = solved ? "true" : "false";
      readout.textContent =
        `a = ${a}，b = 14 - a = ${b}，斜边 c = √(a² + b²) = ${format(c)}；` +
        `周长 = ${format(perimeter)}，面积 = ${format(area)}。` +
        (solved ? " c = 10，周长正好是 24，面积是 24。" : " 当前斜边不是 10。");
    };

    aInput.addEventListener("input", update);
    aInput.addEventListener("change", update);
    root.querySelectorAll("[data-a]").forEach((button) => {
      button.addEventListener("click", () => {
        aInput.value = button.dataset.a;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="right-triangle"]').forEach(init);
})();
