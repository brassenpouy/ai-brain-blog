(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const AX = 320;
  const AY = 80;
  const BX = 80;
  const BY = 380;
  const CX = 560;
  const CY = 380;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => value.toFixed(1);

  const template = `
    <div class="te-app">
      <div class="te-stage">
        <svg id="te-svg" class="te-svg" viewBox="0 0 640 460" role="img"
          aria-label="等腰三角形 ABC 中，D 在 BC 上，E 在 AC 上，角 ADE 等于角 B"></svg>
      </div>
      <div class="te-controls">
        <label>D 在 BC 上的位置
          <input id="te-d" type="range" min="120" max="520" step="1" value="260">
          <output id="te-d-out">260</output>
        </label>
      </div>
      <p class="te-readout" id="te-readout" aria-live="polite"></p>
      <div class="te-presets" role="group" aria-label="示例">
        <button type="button" data-d="180">D 偏左</button>
        <button type="button" data-d="320">D 在中间</button>
        <button type="button" data-d="460">D 偏右</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#te-svg");
    const dInput = root.querySelector("#te-d");
    const dOut = root.querySelector("#te-d-out");

    const baseAngle = Math.atan2(AY - BY, AX - BX);
    const beta = -baseAngle;

    const triABC = make("polygon", { class: "te-tri te-tri-abc" });
    const triABD = make("polygon", { class: "te-tri te-tri-abd" });
    const triDCE = make("polygon", { class: "te-tri te-tri-dce" });
    const lineAD = make("line", { class: "te-seg te-seg-ad" });
    const lineDE = make("line", { class: "te-seg te-seg-de" });
    const arcB = make("path", { class: "te-angle" });
    const arcD = make("path", { class: "te-angle" });
    const arcC = make("path", { class: "te-angle" });

    const points = {};
    ["A", "B", "C", "D", "E"].forEach((key) => {
      points[key] = make("circle", { r: 6, class: `te-point te-point-${key.toLowerCase()}` });
    });
    const labels = {};
    ["A", "B", "C", "D", "E"].forEach((key) => {
      labels[key] = make("text", { class: "te-label", "text-anchor": "middle" });
      labels[key].textContent = key;
    });
    const angleBLabel = make("text", { class: "te-angle-label", "text-anchor": "middle" });
    const angleDLabel = make("text", { class: "te-angle-label", "text-anchor": "middle" });
    const angleCLabel = make("text", { class: "te-angle-label", "text-anchor": "middle" });
    angleBLabel.textContent = "∠B";
    angleDLabel.textContent = "∠ADE";
    angleCLabel.textContent = "∠C";

    [triABC, triABD, triDCE, lineAD, lineDE, arcB, arcD, arcC,
      ...Object.values(points), ...Object.values(labels),
      angleBLabel, angleDLabel, angleCLabel].forEach((node) => svg.appendChild(node));

    const arcPath = (cx, cy, radius, a1, a2) => {
      let delta = a2 - a1;
      while (delta > Math.PI) delta -= 2 * Math.PI;
      while (delta < -Math.PI) delta += 2 * Math.PI;
      const end = a1 + delta;
      const sx = cx + radius * Math.cos(a1);
      const sy = cy + radius * Math.sin(a1);
      const ex = cx + radius * Math.cos(end);
      const ey = cy + radius * Math.sin(end);
      const sweep = delta >= 0 ? 1 : 0;
      return {
        d: `M ${sx} ${sy} A ${radius} ${radius} 0 0 ${sweep} ${ex} ${ey}`,
        mid: a1 + delta / 2,
      };
    };

    const update = () => {
      const dx = Number.parseFloat(dInput.value) || 260;
      dInput.value = String(dx);
      dOut.textContent = String(dx);

      const daAngle = Math.atan2(AY - BY, AX - dx);
      const deAngle = daAngle + beta;

      const ux = Math.cos(deAngle);
      const uy = Math.sin(deAngle);
      const vx = CX - AX;
      const vy = CY - AY;
      const wx = AX - dx;
      const wy = AY - BY;
      const denom = ux * vy - uy * vx;
      const t = (wx * vy - wy * vx) / denom;
      const ex = dx + t * ux;
      const ey = BY + t * uy;

      triABC.setAttribute("points", `${AX},${AY} ${BX},${BY} ${CX},${CY}`);
      triABD.setAttribute("points", `${AX},${AY} ${BX},${BY} ${dx},${BY}`);
      triDCE.setAttribute("points", `${dx},${BY} ${CX},${CY} ${ex},${ey}`);

      lineAD.setAttribute("x1", AX);
      lineAD.setAttribute("y1", AY);
      lineAD.setAttribute("x2", dx);
      lineAD.setAttribute("y2", BY);

      lineDE.setAttribute("x1", dx);
      lineDE.setAttribute("y1", BY);
      lineDE.setAttribute("x2", ex);
      lineDE.setAttribute("y2", ey);

      const bArc = arcPath(BX, BY, 38, baseAngle, 0);
      arcB.setAttribute("d", bArc.d);
      const dArc = arcPath(dx, BY, 34, daAngle, deAngle);
      arcD.setAttribute("d", dArc.d);
      const cArc = arcPath(CX, CY, 38, Math.atan2(AY - CY, AX - CX), Math.PI);
      arcC.setAttribute("d", cArc.d);

      points.A.setAttribute("cx", AX);
      points.A.setAttribute("cy", AY);
      points.B.setAttribute("cx", BX);
      points.B.setAttribute("cy", BY);
      points.C.setAttribute("cx", CX);
      points.C.setAttribute("cy", CY);
      points.D.setAttribute("cx", dx);
      points.D.setAttribute("cy", BY);
      points.E.setAttribute("cx", ex);
      points.E.setAttribute("cy", ey);

      labels.A.setAttribute("x", AX);
      labels.A.setAttribute("y", AY - 18);
      labels.B.setAttribute("x", BX - 18);
      labels.B.setAttribute("y", BY + 24);
      labels.C.setAttribute("x", CX + 18);
      labels.C.setAttribute("y", CY + 24);
      labels.D.setAttribute("x", dx);
      labels.D.setAttribute("y", BY + 26);
      labels.E.setAttribute("x", ex + 16);
      labels.E.setAttribute("y", ey - 10);

      angleBLabel.setAttribute("x", BX + 56 * Math.cos(bArc.mid));
      angleBLabel.setAttribute("y", BY + 56 * Math.sin(bArc.mid) + 4);
      angleDLabel.setAttribute("x", dx + 50 * Math.cos(dArc.mid));
      angleDLabel.setAttribute("y", BY + 50 * Math.sin(dArc.mid) + 4);
      angleCLabel.setAttribute("x", CX + 56 * Math.cos(cArc.mid));
      angleCLabel.setAttribute("y", CY + 56 * Math.sin(cArc.mid) + 4);

      root.querySelector("#te-readout").textContent =
        `∠B = ∠ADE = ∠C = ${format(beta * 180 / Math.PI)}°；` +
        `∠BAD = ∠CDE，所以 △ABD ∽ △DCE。`;
    };

    dInput.addEventListener("input", update);
    dInput.addEventListener("change", update);
    root.querySelectorAll("[data-d]").forEach((button) => {
      button.addEventListener("click", () => {
        dInput.value = button.dataset.d;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="three-equal-angles"]').forEach(init);
})();
