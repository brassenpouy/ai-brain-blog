(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const A = [100, 380];
  const B = [540, 380];
  const C = [320, 80];
  const STAR = [320, 253];

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => value.toFixed(1);
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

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
    return [
      (dot11 * dot02 - dot01 * dot12) * inv,
      (dot00 * dot12 - dot01 * dot02) * inv,
    ];
  };

  const inside = (p) => {
    const [u, v] = barycentric(p);
    const m = 0.03;
    return u > m && v > m && u + v < 1 - m;
  };

  const template = `
    <div class="fp-app">
      <div class="fp-stage">
        <svg id="fp-svg" class="fp-svg" viewBox="0 0 640 460" role="img"
          aria-label="三角形内一点 P 到三个顶点的线段"></svg>
      </div>
      <p class="fp-hint">拖动 P，观察 PA + PB + PC 的变化。</p>
      <p class="fp-readout" id="fp-readout" aria-live="polite"></p>
      <div class="fp-controls">
        <label class="fp-toggle">
          <input id="fp-show-min" type="checkbox">
          显示费马点 P*
        </label>
        <button type="button" id="fp-jump">跳到 P*</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#fp-svg");
    const showMin = root.querySelector("#fp-show-min");
    const jump = root.querySelector("#fp-jump");

    const tri = make("polygon", { class: "fp-tri" });
    const pa = make("line", { class: "fp-seg fp-seg-pa" });
    const pb = make("line", { class: "fp-seg fp-seg-pb" });
    const pc = make("line", { class: "fp-seg fp-seg-pc" });
    const pMark = make("circle", { r: 8, class: "fp-point-p" });
    const starMark = make("circle", { r: 7, class: "fp-star" });
    const starLabel = make("text", { x: STAR[0] + 14, y: STAR[1] - 10, class: "fp-label" });
    starLabel.textContent = "P*";

    const labels = {};
    ["A", "B", "C"].forEach((key) => {
      labels[key] = make("text", { class: "fp-label", "text-anchor": "middle" });
      labels[key].textContent = key;
    });
    const pLabel = make("text", { class: "fp-label", "text-anchor": "middle" });
    pLabel.textContent = "P";

    [tri, pa, pb, pc, pMark, starMark, starLabel,
      ...Object.values(labels), pLabel].forEach((node) => svg.appendChild(node));

    let px = 300;
    let py = 300;
    const minSum = dist(STAR, A) + dist(STAR, B) + dist(STAR, C);

    const update = () => {
      tri.setAttribute("points", `${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]}`);

      pa.setAttribute("x1", px);
      pa.setAttribute("y1", py);
      pa.setAttribute("x2", A[0]);
      pa.setAttribute("y2", A[1]);
      pb.setAttribute("x1", px);
      pb.setAttribute("y1", py);
      pb.setAttribute("x2", B[0]);
      pb.setAttribute("y2", B[1]);
      pc.setAttribute("x1", px);
      pc.setAttribute("y1", py);
      pc.setAttribute("x2", C[0]);
      pc.setAttribute("y2", C[1]);

      pMark.setAttribute("cx", px);
      pMark.setAttribute("cy", py);
      starMark.setAttribute("cx", STAR[0]);
      starMark.setAttribute("cy", STAR[1]);

      labels.A.setAttribute("x", A[0] - 18);
      labels.A.setAttribute("y", A[1] + 24);
      labels.B.setAttribute("x", B[0] + 18);
      labels.B.setAttribute("y", B[1] + 24);
      labels.C.setAttribute("x", C[0]);
      labels.C.setAttribute("y", C[1] - 16);
      pLabel.setAttribute("x", px + 16);
      pLabel.setAttribute("y", py - 12);

      const show = showMin.checked;
      starMark.style.display = show ? "" : "none";
      starLabel.style.display = show ? "" : "none";

      const sum = dist([px, py], A) + dist([px, py], B) + dist([px, py], C);
      const near = Math.abs(sum - minSum) < 1;
      root.querySelector("#fp-readout").dataset.min = near ? "true" : "false";
      root.querySelector("#fp-readout").textContent =
        `PA = ${format(dist([px, py], A))}，PB = ${format(dist([px, py], B))}，` +
        `PC = ${format(dist([px, py], C))}；PA + PB + PC = ${format(sum)}。` +
        `最小值是 ${format(minSum)}。` +
        (near ? " 这里就是费马点附近。" : "");
    };

    const toSvg = (event) => {
      const rect = svg.getBoundingClientRect();
      return [
        (event.clientX - rect.left) * 640 / rect.width,
        (event.clientY - rect.top) * 460 / rect.height,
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

    showMin.addEventListener("change", update);
    jump.addEventListener("click", () => {
      px = STAR[0];
      py = STAR[1];
      showMin.checked = true;
      update();
    });

    update();
  };

  document.querySelectorAll('[data-viz="fermat-point"]').forEach(init);
})();
