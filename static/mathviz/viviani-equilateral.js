(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const BASE = 440;
  const HEIGHT = BASE * Math.sqrt(3) / 2;
  const AX = 320;
  const AY = 440 - HEIGHT;
  const BX = 100;
  const BY = 440;
  const CX = 540;
  const CY = 440;
  const A = [AX, AY];
  const B = [BX, BY];
  const C = [CX, CY];

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => value.toFixed(1);

  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

  const pointLineDistance = (p, a, b) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    return Math.abs(dx * (p[1] - a[1]) - dy * (p[0] - a[0])) / Math.hypot(dx, dy);
  };

  const foot = (p, a, b) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
    return [a[0] + t * dx, a[1] + t * dy];
  };

  const barycentric = (p) => {
    const v0 = [C[0] - A[0], C[1] - A[1]];
    const v1 = [B[0] - A[0], B[1] - A[1]];
    const v2 = [p[0] - A[0], p[1] - A[1]];
    const dot00 = v0[0] * v0[0] + v0[1] * v0[1];
    const dot01 = v0[0] * v1[0] + v0[1] * v1[1];
    const dot02 = v0[0] * v2[0] + v0[1] * v2[1];
    const dot11 = v1[0] * v1[0] + v1[1] * v1[1];
    const dot12 = v1[0] * v2[0] + v1[1] * v2[1];
    const inv = 1 / (dot00 * dot11 - dot01 * dot01);
    const u = (dot11 * dot02 - dot01 * dot12) * inv;
    const v = (dot00 * dot12 - dot01 * dot02) * inv;
    return [u, v];
  };

  const inside = (p) => {
    const [u, v] = barycentric(p);
    const margin = 0.03;
    return u > margin && v > margin && u + v < 1 - margin;
  };

  const template = `
    <div class="ve-app">
      <div class="ve-stage">
        <svg id="ve-svg" class="ve-svg" viewBox="0 0 640 480" role="img"
          aria-label="等边三角形内一点 P 到三边的垂线段"></svg>
      </div>
      <p class="ve-hint">拖动 P，观察三条垂线段长度之和。</p>
      <p class="ve-readout" id="ve-readout" aria-live="polite"></p>
      <div class="ve-presets" role="group" aria-label="示例">
        <button type="button" data-place="centroid">回到中心</button>
        <button type="button" data-place="near-a">靠近 A</button>
        <button type="button" data-place="near-b">靠近 B</button>
        <button type="button" data-place="near-c">靠近 C</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#ve-svg");
    const tri = make("polygon", { class: "ve-tri" });
    const perpBC = make("line", { class: "ve-perp" });
    const perpCA = make("line", { class: "ve-perp" });
    const perpAB = make("line", { class: "ve-perp" });
    const feet = {
      bc: make("circle", { r: 4, class: "ve-foot" }),
      ca: make("circle", { r: 4, class: "ve-foot" }),
      ab: make("circle", { r: 4, class: "ve-foot" }),
    };
    const pMark = make("circle", { r: 8, class: "ve-point-p" });
    const labels = {};
    ["A", "B", "C"].forEach((key) => {
      labels[key] = make("text", { class: "ve-label", "text-anchor": "middle" });
      labels[key].textContent = key;
    });
    const pLabel = make("text", { class: "ve-label", "text-anchor": "middle" });
    pLabel.textContent = "P";
    const values = {
      bc: make("text", { class: "ve-value", "text-anchor": "middle" }),
      ca: make("text", { class: "ve-value", "text-anchor": "middle" }),
      ab: make("text", { class: "ve-value", "text-anchor": "middle" }),
    };

    [tri, perpBC, perpCA, perpAB, feet.bc, feet.ca, feet.ab, pMark,
      ...Object.values(labels), pLabel, ...Object.values(values)].forEach((node) => svg.appendChild(node));

    let px = AX;
    let py = (AY + BY + CY) / 3;

    const update = () => {
      tri.setAttribute("points", `${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]}`);

      const fbc = foot([px, py], B, C);
      const fca = foot([px, py], C, A);
      const fab = foot([px, py], A, B);

      perpBC.setAttribute("x1", px);
      perpBC.setAttribute("y1", py);
      perpBC.setAttribute("x2", fbc[0]);
      perpBC.setAttribute("y2", fbc[1]);
      perpCA.setAttribute("x1", px);
      perpCA.setAttribute("y1", py);
      perpCA.setAttribute("x2", fca[0]);
      perpCA.setAttribute("y2", fca[1]);
      perpAB.setAttribute("x1", px);
      perpAB.setAttribute("y1", py);
      perpAB.setAttribute("x2", fab[0]);
      perpAB.setAttribute("y2", fab[1]);

      feet.bc.setAttribute("cx", fbc[0]);
      feet.bc.setAttribute("cy", fbc[1]);
      feet.ca.setAttribute("cx", fca[0]);
      feet.ca.setAttribute("cy", fca[1]);
      feet.ab.setAttribute("cx", fab[0]);
      feet.ab.setAttribute("cy", fab[1]);

      pMark.setAttribute("cx", px);
      pMark.setAttribute("cy", py);

      labels.A.setAttribute("x", AX);
      labels.A.setAttribute("y", AY - 16);
      labels.B.setAttribute("x", BX - 16);
      labels.B.setAttribute("y", BY + 24);
      labels.C.setAttribute("x", CX + 16);
      labels.C.setAttribute("y", CY + 24);
      pLabel.setAttribute("x", px + 16);
      pLabel.setAttribute("y", py - 12);

      const x = pointLineDistance([px, py], B, C);
      const y = pointLineDistance([px, py], C, A);
      const z = pointLineDistance([px, py], A, B);

      values.bc.setAttribute("x", (px + fbc[0]) / 2 + 14);
      values.bc.setAttribute("y", (py + fbc[1]) / 2 + 4);
      values.bc.textContent = `x=${format(x)}`;
      values.ca.setAttribute("x", (px + fca[0]) / 2 - 18);
      values.ca.setAttribute("y", (py + fca[1]) / 2);
      values.ca.textContent = `y=${format(y)}`;
      values.ab.setAttribute("x", (px + fab[0]) / 2 + 18);
      values.ab.setAttribute("y", (py + fab[1]) / 2);
      values.ab.textContent = `z=${format(z)}`;

      root.querySelector("#ve-readout").textContent =
        `x = ${format(x)}，y = ${format(y)}，z = ${format(z)}；` +
        `x + y + z = ${format(x + y + z)}，高 h = ${format(HEIGHT)}。`;
    };

    const toSvg = (event) => {
      const rect = svg.getBoundingClientRect();
      return [
        (event.clientX - rect.left) * 640 / rect.width,
        (event.clientY - rect.top) * 480 / rect.height,
      ];
    };

    const moveTo = (event) => {
      const [x, y] = toSvg(event);
      if (inside([x, y])) {
        px = x;
        py = y;
        update();
      }
    };

    pMark.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      pMark.setPointerCapture(event.pointerId);
      moveTo(event);
    });
    pMark.addEventListener("pointermove", (event) => {
      if (pMark.hasPointerCapture(event.pointerId)) {
        moveTo(event);
      }
    });
    pMark.addEventListener("pointerup", (event) => {
      if (pMark.hasPointerCapture(event.pointerId)) {
        pMark.releasePointerCapture(event.pointerId);
      }
    });

    root.querySelectorAll("[data-place]").forEach((button) => {
      button.addEventListener("click", () => {
        const place = button.dataset.place;
        if (place === "centroid") {
          px = AX;
          py = (AY + BY + CY) / 3;
        } else if (place === "near-a") {
          px = AX;
          py = AY + HEIGHT * 0.22;
        } else if (place === "near-b") {
          px = BX + BASE * 0.22;
          py = BY - HEIGHT * 0.18;
        } else if (place === "near-c") {
          px = CX - BASE * 0.22;
          py = CY - HEIGHT * 0.18;
        }
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="viviani-equilateral"]').forEach(init);
})();
