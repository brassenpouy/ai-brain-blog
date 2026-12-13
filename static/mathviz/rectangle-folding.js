(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const A = [100, 100];
  const B = [500, 100];
  const C = [500, 340];
  const D = [100, 340];
  const PX = 40;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => value.toFixed(2);

  const template = `
    <div class="rf-app">
      <div class="rf-stage">
        <svg id="rf-svg" class="rf-svg" viewBox="0 0 620 460" role="img"
          aria-label="矩形 ABCD 沿 AE 折叠，B 的对应点是 F"></svg>
      </div>
      <div class="rf-controls">
        <label>BE 的长度
          <input id="rf-be" type="range" min="0" max="6" step="0.01" value="2">
          <output id="rf-be-out">2.00</output>
        </label>
      </div>
      <p class="rf-readout" id="rf-readout" aria-live="polite"></p>
      <div class="rf-presets" role="group" aria-label="示例">
        <button type="button" data-be="2">BE = 2</button>
        <button type="button" data-be="4">BE = 4</button>
        <button type="button" data-be="3.333333">让 F 落在 CD 上</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#rf-svg");
    const beInput = root.querySelector("#rf-be");
    const beOut = root.querySelector("#rf-be-out");

    const rect = make("polygon", { class: "rf-rect" });
    const triABE = make("polygon", { class: "rf-tri-abe" });
    const triAFE = make("polygon", { class: "rf-tri-afe" });
    const crease = make("line", { class: "rf-crease" });
    const af = make("line", { class: "rf-seg rf-seg-af" });
    const ef = make("line", { class: "rf-seg rf-seg-ef" });
    const bf = make("line", { class: "rf-seg rf-seg-bf" });
    const pE = make("circle", { r: 6, class: "rf-point rf-point-e" });
    const pF = make("circle", { r: 7, class: "rf-point rf-point-f" });

    const labels = {};
    ["A", "B", "C", "D", "E", "F"].forEach((key) => {
      labels[key] = make("text", { class: "rf-label", "text-anchor": "middle" });
      labels[key].textContent = key;
    });

    [rect, triABE, triAFE, crease, af, ef, bf, pE, pF,
      ...Object.values(labels)].forEach((node) => svg.appendChild(node));

    const update = () => {
      const be = Number.parseFloat(beInput.value) || 0;
      const E = [B[0], B[1] + be * PX];

      const vx = E[0] - A[0];
      const vy = E[1] - A[1];
      const wx = B[0] - A[0];
      const wy = B[1] - A[1];
      const proj = (wx * vx + wy * vy) / (vx * vx + vy * vy);
      const footX = A[0] + proj * vx;
      const footY = A[1] + proj * vy;
      const F = [2 * footX - B[0], 2 * footY - B[1]];

      beInput.value = String(be);
      beOut.textContent = format(be);

      rect.setAttribute("points", `${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]} ${D[0]},${D[1]}`);
      triABE.setAttribute("points", `${A[0]},${A[1]} ${B[0]},${B[1]} ${E[0]},${E[1]}`);
      triAFE.setAttribute("points", `${A[0]},${A[1]} ${F[0]},${F[1]} ${E[0]},${E[1]}`);

      crease.setAttribute("x1", A[0]);
      crease.setAttribute("y1", A[1]);
      crease.setAttribute("x2", E[0]);
      crease.setAttribute("y2", E[1]);

      af.setAttribute("x1", A[0]);
      af.setAttribute("y1", A[1]);
      af.setAttribute("x2", F[0]);
      af.setAttribute("y2", F[1]);

      ef.setAttribute("x1", E[0]);
      ef.setAttribute("y1", E[1]);
      ef.setAttribute("x2", F[0]);
      ef.setAttribute("y2", F[1]);

      bf.setAttribute("x1", B[0]);
      bf.setAttribute("y1", B[1]);
      bf.setAttribute("x2", F[0]);
      bf.setAttribute("y2", F[1]);

      pE.setAttribute("cx", E[0]);
      pE.setAttribute("cy", E[1]);
      pF.setAttribute("cx", F[0]);
      pF.setAttribute("cy", F[1]);

      labels.A.setAttribute("x", A[0] - 18);
      labels.A.setAttribute("y", A[1] - 12);
      labels.B.setAttribute("x", B[0] + 18);
      labels.B.setAttribute("y", B[1] - 12);
      labels.C.setAttribute("x", C[0] + 18);
      labels.C.setAttribute("y", C[1] + 24);
      labels.D.setAttribute("x", D[0] - 18);
      labels.D.setAttribute("y", D[1] + 24);
      labels.E.setAttribute("x", E[0] + 18);
      labels.E.setAttribute("y", E[1] + 5);
      labels.F.setAttribute("x", F[0] + 18);
      labels.F.setAttribute("y", F[1] - 10);

      const onCD = Math.abs(F[1] - D[1]) < 2;
      const df = (F[0] - D[0]) / PX;
      const cf = (C[0] - F[0]) / PX;
      root.querySelector("#rf-readout").dataset.oncd = onCD ? "true" : "false";
      root.querySelector("#rf-readout").textContent =
        `BE = ${format(be)}，EF = ${format(be)}，AF = 10；` +
        (onCD
          ? `F 落在 CD 上：DF = ${format(df)}，CF = ${format(cf)}。`
          : `F 还没有落到 CD 上。拖动 BE，找到让 F 落在 CD 上的位置。`);
    };

    beInput.addEventListener("input", update);
    beInput.addEventListener("change", update);
    root.querySelectorAll("[data-be]").forEach((button) => {
      button.addEventListener("click", () => {
        beInput.value = button.dataset.be;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="rectangle-folding"]').forEach(init);
})();
