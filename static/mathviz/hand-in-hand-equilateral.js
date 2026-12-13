(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const AX = 280;
  const AY = 340;
  const L = 180;
  const B = [AX + L, AY];
  const C = [AX + L * Math.cos(-Math.PI / 3), AY + L * Math.sin(-Math.PI / 3)];

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => value.toFixed(1);

  const template = `
    <div class="hh-app">
      <div class="hh-stage">
        <svg id="hh-svg" class="hh-svg" viewBox="0 0 640 480" role="img"
          aria-label="两个共顶点 A 的等边三角形，连接 BD 和 CE"></svg>
      </div>
      <div class="hh-controls">
        <label>第二个等边三角形的旋转角
          <input id="hh-phi" type="range" min="-40" max="-10" step="1" value="-30">
          <output id="hh-phi-out">-30°</output>
        </label>
      </div>
      <p class="hh-readout" id="hh-readout" aria-live="polite"></p>
      <div class="hh-presets" role="group" aria-label="示例">
        <button type="button" data-phi="-40">-40°</button>
        <button type="button" data-phi="-30">-30°</button>
        <button type="button" data-phi="-20">-20°</button>
        <button type="button" data-phi="-10">-10°</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#hh-svg");
    const phiInput = root.querySelector("#hh-phi");
    const phiOut = root.querySelector("#hh-phi-out");

    const tri1 = make("polygon", { class: "hh-tri hh-tri-1" });
    const tri2 = make("polygon", { class: "hh-tri hh-tri-2" });
    const bd = make("line", { class: "hh-seg hh-seg-bd" });
    const ce = make("line", { class: "hh-seg hh-seg-ce" });

    const points = {};
    ["A", "B", "C", "D", "E"].forEach((key) => {
      points[key] = make("circle", { r: 6, class: `hh-point hh-point-${key.toLowerCase()}` });
    });
    const labels = {};
    ["A", "B", "C", "D", "E"].forEach((key) => {
      labels[key] = make("text", { class: "hh-label", "text-anchor": "middle" });
      labels[key].textContent = key;
    });

    const bdLabel = make("text", { class: "hh-value hh-value-bd", "text-anchor": "middle" });
    const ceLabel = make("text", { class: "hh-value hh-value-ce", "text-anchor": "middle" });

    [tri1, tri2, bd, ce, ...Object.values(points), ...Object.values(labels), bdLabel, ceLabel]
      .forEach((node) => svg.appendChild(node));

    const update = () => {
      const phi = (Number.parseFloat(phiInput.value) || -30) * Math.PI / 180;
      const D = [AX + L * Math.cos(phi), AY + L * Math.sin(phi)];
      const E = [
        AX + L * Math.cos(phi - Math.PI / 3),
        AY + L * Math.sin(phi - Math.PI / 3),
      ];

      phiInput.value = String(Math.round(phi * 180 / Math.PI));
      phiOut.textContent = `${Math.round(phi * 180 / Math.PI)}°`;

      tri1.setAttribute("points", `${AX},${AY} ${B[0]},${B[1]} ${C[0]},${C[1]}`);
      tri2.setAttribute("points", `${AX},${AY} ${D[0]},${D[1]} ${E[0]},${E[1]}`);

      bd.setAttribute("x1", B[0]);
      bd.setAttribute("y1", B[1]);
      bd.setAttribute("x2", D[0]);
      bd.setAttribute("y2", D[1]);

      ce.setAttribute("x1", C[0]);
      ce.setAttribute("y1", C[1]);
      ce.setAttribute("x2", E[0]);
      ce.setAttribute("y2", E[1]);

      points.A.setAttribute("cx", AX);
      points.A.setAttribute("cy", AY);
      points.B.setAttribute("cx", B[0]);
      points.B.setAttribute("cy", B[1]);
      points.C.setAttribute("cx", C[0]);
      points.C.setAttribute("cy", C[1]);
      points.D.setAttribute("cx", D[0]);
      points.D.setAttribute("cy", D[1]);
      points.E.setAttribute("cx", E[0]);
      points.E.setAttribute("cy", E[1]);

      labels.A.setAttribute("x", AX - 16);
      labels.A.setAttribute("y", AY + 24);
      labels.B.setAttribute("x", B[0] + 14);
      labels.B.setAttribute("y", B[1] + 5);
      labels.C.setAttribute("x", C[0] - 4);
      labels.C.setAttribute("y", C[1] - 14);
      labels.D.setAttribute("x", D[0] + 15);
      labels.D.setAttribute("y", D[1] + 5);
      labels.E.setAttribute("x", E[0] - 8);
      labels.E.setAttribute("y", E[1] - 14);

      const bdMid = [(B[0] + D[0]) / 2, (B[1] + D[1]) / 2];
      const ceMid = [(C[0] + E[0]) / 2, (C[1] + E[1]) / 2];
      bdLabel.setAttribute("x", bdMid[0] + 18);
      bdLabel.setAttribute("y", bdMid[1] + 5);
      bdLabel.textContent = `BD=${format(Math.hypot(D[0] - B[0], D[1] - B[1]))}`;
      ceLabel.setAttribute("x", ceMid[0] - 18);
      ceLabel.setAttribute("y", ceMid[1] - 8);
      ceLabel.textContent = `CE=${format(Math.hypot(E[0] - C[0], E[1] - C[1]))}`;

      const bdLen = Math.hypot(D[0] - B[0], D[1] - B[1]);
      const ceLen = Math.hypot(E[0] - C[0], E[1] - C[1]);
      root.querySelector("#hh-readout").textContent =
        `BD = ${format(bdLen)}，CE = ${format(ceLen)}；` +
        `把 △ABD 绕 A 旋转 60°，B 到 C，D 到 E，所以 BD 转到 CE。`;
    };

    phiInput.addEventListener("input", update);
    phiInput.addEventListener("change", update);
    root.querySelectorAll("[data-phi]").forEach((button) => {
      button.addEventListener("click", () => {
        phiInput.value = button.dataset.phi;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="hand-in-hand-equilateral"]').forEach(init);
})();
