(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const SCALE = 28;
  const B = [50, 400];
  const C = [50 + 14 * SCALE, 400];
  const A = [50 + 5 * SCALE, 400 - 12 * SCALE];
  const I = [50 + 6 * SCALE, 400 - 4 * SCALE];
  const R = 4 * SCALE;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const template = `
    <div class="inr-app">
      <div class="inr-stage">
        <svg id="inr-svg" class="inr-svg" viewBox="0 0 520 460" role="img"
          aria-label="边长为 13、14、15 的三角形及其内切圆"></svg>
      </div>
      <div class="inr-controls">
        <label class="inr-toggle">
          <input id="inr-split" type="checkbox" checked>
          显示面积拆分
        </label>
      </div>
      <p class="inr-readout" id="inr-readout" aria-live="polite"></p>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#inr-svg");
    const split = root.querySelector("#inr-split");

    const tri = make("polygon", { class: "inr-tri" });
    const incircle = make("circle", { cx: I[0], cy: I[1], r: R, class: "inr-circle" });
    const center = make("circle", { cx: I[0], cy: I[1], r: 5, class: "inr-center" });
    const splitA = make("polygon", { class: "inr-split inr-split-a" });
    const splitB = make("polygon", { class: "inr-split inr-split-b" });
    const splitC = make("polygon", { class: "inr-split inr-split-c" });

    const labels = {};
    ["A", "B", "C", "I"].forEach((key) => {
      labels[key] = make("text", { class: "inr-label", "text-anchor": "middle" });
      labels[key].textContent = key;
    });

    [tri, splitA, splitB, splitC, incircle, center, ...Object.values(labels)]
      .forEach((node) => svg.appendChild(node));

    labels.A.setAttribute("x", A[0]);
    labels.A.setAttribute("y", A[1] - 18);
    labels.B.setAttribute("x", B[0] - 18);
    labels.B.setAttribute("y", B[1] + 24);
    labels.C.setAttribute("x", C[0] + 18);
    labels.C.setAttribute("y", C[1] + 24);
    labels.I.setAttribute("x", I[0] + 14);
    labels.I.setAttribute("y", I[1] - 12);

    tri.setAttribute("points", `${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]}`);

    const update = () => {
      const show = split.checked;
      [splitA, splitB, splitC].forEach((node) => {
        node.style.display = show ? "" : "none";
      });

      splitA.setAttribute("points", `${I[0]},${I[1]} ${A[0]},${A[1]} ${B[0]},${B[1]}`);
      splitB.setAttribute("points", `${I[0]},${I[1]} ${B[0]},${B[1]} ${C[0]},${C[1]}`);
      splitC.setAttribute("points", `${I[0]},${I[1]} ${C[0]},${C[1]} ${A[0]},${A[1]}`);

      root.querySelector("#inr-readout").textContent =
        `AB = 13，BC = 14，CA = 15；` +
        `面积 S = 84，半周长 s = 21；` +
        `r = S / s = 84 / 21 = 4。`;
    };

    split.addEventListener("change", update);
    update();
  };

  document.querySelectorAll('[data-viz="inradius-13-14-15"]').forEach(init);
})();
