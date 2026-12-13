(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const SIDE = 10;
  const PX = 26;
  const AX = 280;
  const AY = 60;
  const BX = AX + SIDE * PX;
  const CY = AY + SIDE * PX;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => {
    const v = Math.abs(value) < 0.05 ? 0 : value;
    return v.toFixed(1);
  };

  const template = `
    <div class="sa-app">
      <div class="sa-stage">
        <svg id="sa-svg" class="sa-svg" viewBox="0 0 620 420" role="img"
          aria-label="正方形 ABCD 中，E 在 BC 上，F 在 CD 上，角 EAF 为 45 度"></svg>
      </div>
      <div class="sa-controls">
        <label>BE 的长度
          <input id="sa-be" type="range" min="0" max="10" step="0.1" value="4">
          <output id="sa-be-out">4.0</output>
        </label>
        <label class="sa-toggle">
          <input id="sa-rotate" type="checkbox" checked>
          显示旋转后的 △ADG
        </label>
      </div>
      <p class="sa-readout" id="sa-readout" aria-live="polite"></p>
      <div class="sa-presets" role="group" aria-label="示例">
        <button type="button" data-be="2">BE = 2</button>
        <button type="button" data-be="4">BE = 4</button>
        <button type="button" data-be="6">BE = 6</button>
        <button type="button" data-be="8">BE = 8</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#sa-svg");
    const beInput = root.querySelector("#sa-be");
    const beOut = root.querySelector("#sa-be-out");
    const rotate = root.querySelector("#sa-rotate");

    const A = [AX, AY];
    const B = [BX, AY];
    const C = [BX, CY];
    const D = [AX, CY];

    const square = make("polygon", { class: "sa-square" });
    const triABE = make("polygon", { class: "sa-tri-abe" });
    const triADG = make("polygon", { class: "sa-tri-adg" });
    const lineBE = make("line", { class: "sa-seg sa-seg-be" });
    const lineDF = make("line", { class: "sa-seg sa-seg-df" });
    const lineEF = make("line", { class: "sa-seg sa-seg-ef" });
    const lineGF = make("line", { class: "sa-seg sa-seg-gf" });
    const angleArc = make("path", { class: "sa-angle-arc" });

    const points = {};
    ["A", "B", "C", "D", "E", "F", "G"].forEach((key) => {
      points[key] = make("circle", { r: key === "A" ? 5 : 6, class: `sa-point sa-point-${key.toLowerCase()}` });
    });

    const labels = {};
    ["A", "B", "C", "D", "E", "F", "G"].forEach((key) => {
      labels[key] = make("text", { class: `sa-label sa-label-${key.toLowerCase()}` });
      labels[key].textContent = key;
    });

    const beLabel = make("text", { class: "sa-value sa-value-be", "text-anchor": "start" });
    const dfLabel = make("text", { class: "sa-value sa-value-df", "text-anchor": "middle" });
    const efLabel = make("text", { class: "sa-value sa-value-ef", "text-anchor": "middle" });
    const gfLabel = make("text", { class: "sa-value sa-value-gf", "text-anchor": "middle" });
    const angleLabel = make("text", { class: "sa-angle-label", "text-anchor": "middle" });
    angleLabel.textContent = "45°";

    [square, triABE, triADG, lineBE, lineDF, lineEF, lineGF, angleArc].forEach((node) => svg.appendChild(node));
    Object.values(points).forEach((node) => svg.appendChild(node));
    Object.values(labels).forEach((node) => svg.appendChild(node));
    [beLabel, dfLabel, efLabel, gfLabel, angleLabel].forEach((node) => svg.appendChild(node));

    const update = () => {
      const be = Number.parseFloat(beInput.value) || 0;
      const alpha = Math.atan(be / SIDE);
      const beta = Math.PI / 4 - alpha;
      const df = SIDE * Math.tan(beta);

      const ex = BX;
      const ey = AY + be * PX;
      const fx = AX + df * PX;
      const fy = CY;
      const gx = AX - be * PX;
      const gy = CY;

      const ef = Math.hypot(fx - ex, fy - ey) / PX;
      const gf = Math.hypot(fx - gx, fy - gy) / PX;

      beInput.value = String(be);
      beOut.textContent = format(be);

      square.setAttribute("points", `${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]} ${D[0]},${D[1]}`);
      triABE.setAttribute("points", `${A[0]},${A[1]} ${B[0]},${B[1]} ${ex},${ey}`);
      triADG.setAttribute("points", `${A[0]},${A[1]} ${D[0]},${D[1]} ${gx},${gy}`);

      lineBE.setAttribute("x1", B[0]);
      lineBE.setAttribute("y1", B[1]);
      lineBE.setAttribute("x2", ex);
      lineBE.setAttribute("y2", ey);

      lineDF.setAttribute("x1", D[0]);
      lineDF.setAttribute("y1", D[1]);
      lineDF.setAttribute("x2", fx);
      lineDF.setAttribute("y2", fy);

      lineEF.setAttribute("x1", ex);
      lineEF.setAttribute("y1", ey);
      lineEF.setAttribute("x2", fx);
      lineEF.setAttribute("y2", fy);

      lineGF.setAttribute("x1", gx);
      lineGF.setAttribute("y1", gy);
      lineGF.setAttribute("x2", fx);
      lineGF.setAttribute("y2", fy);

      points.A.setAttribute("cx", A[0]);
      points.A.setAttribute("cy", A[1]);
      points.B.setAttribute("cx", B[0]);
      points.B.setAttribute("cy", B[1]);
      points.C.setAttribute("cx", C[0]);
      points.C.setAttribute("cy", C[1]);
      points.D.setAttribute("cx", D[0]);
      points.D.setAttribute("cy", D[1]);
      points.E.setAttribute("cx", ex);
      points.E.setAttribute("cy", ey);
      points.F.setAttribute("cx", fx);
      points.F.setAttribute("cy", fy);
      points.G.setAttribute("cx", gx);
      points.G.setAttribute("cy", gy);

      labels.A.setAttribute("x", A[0] - 18);
      labels.A.setAttribute("y", A[1] - 12);
      labels.B.setAttribute("x", B[0] + 14);
      labels.B.setAttribute("y", B[1] - 12);
      labels.C.setAttribute("x", C[0] + 14);
      labels.C.setAttribute("y", C[1] + 24);
      labels.D.setAttribute("x", D[0] - 18);
      labels.D.setAttribute("y", D[1] - 12);
      labels.E.setAttribute("x", ex + 14);
      labels.E.setAttribute("y", ey + 4);
      labels.F.setAttribute("x", fx);
      labels.F.setAttribute("y", fy + 26);
      labels.G.setAttribute("x", gx - 8);
      labels.G.setAttribute("y", gy + 26);

      beLabel.setAttribute("x", BX + 12);
      beLabel.setAttribute("y", (AY + ey) / 2 + 4);
      beLabel.textContent = `BE=${format(be)}`;

      dfLabel.setAttribute("x", (D[0] + fx) / 2);
      dfLabel.setAttribute("y", CY + 24);
      dfLabel.textContent = `DF=${format(df)}`;

      const mx = (ex + fx) / 2;
      const my = (ey + fy) / 2;
      const dx = fx - ex;
      const dy = fy - ey;
      const len = Math.hypot(dx, dy) || 1;
      efLabel.setAttribute("x", mx - (dy / len) * 18);
      efLabel.setAttribute("y", my + (dx / len) * 18 + 4);
      efLabel.textContent = `EF=${format(ef)}`;

      gfLabel.setAttribute("x", (gx + fx) / 2);
      gfLabel.setAttribute("y", CY - 10);
      gfLabel.textContent = `GF=${format(gf)}`;

      const aeAngle = Math.atan2(ey - AY, ex - AX);
      const afAngle = Math.atan2(fy - AY, fx - AX);
      const radius = 50;
      const arcStart = [
        AX + radius * Math.cos(aeAngle),
        AY + radius * Math.sin(aeAngle),
      ];
      const arcEnd = [
        AX + radius * Math.cos(afAngle),
        AY + radius * Math.sin(afAngle),
      ];
      angleArc.setAttribute(
        "d",
        `M ${arcStart[0]} ${arcStart[1]} A ${radius} ${radius} 0 0 1 ${arcEnd[0]} ${arcEnd[1]}`
      );
      const midAngle = (aeAngle + afAngle) / 2;
      angleLabel.setAttribute("x", AX + 72 * Math.cos(midAngle));
      angleLabel.setAttribute("y", AY + 72 * Math.sin(midAngle) + 4);

      const showRotation = rotate.checked && be > 0.1;
      triADG.style.display = showRotation ? "" : "none";
      lineGF.style.display = showRotation ? "" : "none";
      labels.G.style.display = showRotation ? "" : "none";
      points.G.style.display = showRotation ? "" : "none";
      gfLabel.style.display = showRotation ? "" : "none";

      root.querySelector("#sa-readout").textContent =
        `BE = ${format(be)}，DF = ${format(df)}，EF = ${format(ef)}；` +
        `BE + DF = ${format(be + df)}。` +
        (showRotation ? ` 旋转后 DG = BE，GF = EF = ${format(gf)}。` : "");
    };

    beInput.addEventListener("input", update);
    beInput.addEventListener("change", update);
    rotate.addEventListener("change", update);

    root.querySelectorAll("[data-be]").forEach((button) => {
      button.addEventListener("click", () => {
        beInput.value = button.dataset.be;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="square-half-angle"]').forEach(init);
})();
