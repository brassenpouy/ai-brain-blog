(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const O = [320, 230];
  const R = 160;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const pt = (deg) => {
    const t = deg * Math.PI / 180;
    return [O[0] + R * Math.cos(t), O[1] + R * Math.sin(t)];
  };

  const template = `
    <div class="hs-app">
      <div class="hs-stage">
        <svg id="hs-svg" class="hs-svg" viewBox="0 0 640 460" role="img"
          aria-label="圆内接正六边形，边 AB 与弧 AB 围成的弓形"></svg>
      </div>
      <div class="hs-controls">
        <label class="hs-toggle">
          <input id="hs-triangle" type="checkbox" checked>
          显示三角形 OAB
        </label>
      </div>
      <p class="hs-readout" id="hs-readout" aria-live="polite"></p>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#hs-svg");
    const triangleToggle = root.querySelector("#hs-triangle");

    const A = pt(0);
    const B = pt(60);
    const hex = [0, 60, 120, 180, 240, 300].map(pt);

    svg.appendChild(make("circle", { cx: O[0], cy: O[1], r: R, class: "hs-circle" }));

    const hexagon = make("polygon", {
      points: hex.map((p) => `${p[0]},${p[1]}`).join(" "),
      class: "hs-hex",
    });
    svg.appendChild(hexagon);

    const sector = make("path", {
      d: `M ${O[0]} ${O[1]} L ${A[0]} ${A[1]} A ${R} ${R} 0 0 1 ${B[0]} ${B[1]} Z`,
      class: "hs-sector",
    });
    svg.appendChild(sector);

    const tri = make("polygon", {
      points: `${O[0]},${O[1]} ${A[0]},${A[1]} ${B[0]},${B[1]}`,
      class: "hs-tri",
    });
    svg.appendChild(tri);

    const chord = make("line", {
      x1: A[0], y1: A[1], x2: B[0], y2: B[1], class: "hs-chord",
    });
    svg.appendChild(chord);

    const arc = make("path", {
      d: `M ${A[0]} ${A[1]} A ${R} ${R} 0 0 1 ${B[0]} ${B[1]}`,
      class: "hs-arc",
    });
    svg.appendChild(arc);

    const center = make("circle", { cx: O[0], cy: O[1], r: 4, class: "hs-center" });
    const pA = make("circle", { cx: A[0], cy: A[1], r: 5, class: "hs-point" });
    const pB = make("circle", { cx: B[0], cy: B[1], r: 5, class: "hs-point" });
    [center, pA, pB].forEach((node) => svg.appendChild(node));

    const labels = {};
    ["O", "A", "B"].forEach((key) => {
      labels[key] = make("text", { class: "hs-label", "text-anchor": "middle" });
      labels[key].textContent = key;
      svg.appendChild(labels[key]);
    });
    labels.O.setAttribute("x", O[0] - 14);
    labels.O.setAttribute("y", O[1] + 22);
    labels.A.setAttribute("x", A[0] + 16);
    labels.A.setAttribute("y", A[1] + 5);
    labels.B.setAttribute("x", B[0] + 14);
    labels.B.setAttribute("y", B[1] + 20);

    const update = () => {
      tri.style.display = triangleToggle.checked ? "" : "none";
      root.querySelector("#hs-readout").textContent =
        "半径 r = 2，圆心角 ∠AOB = 60°；" +
        "扇形面积 = 2π/3，三角形 OAB 面积 = √3；" +
        "弓形面积 = 2π/3 - √3 ≈ " + (2 * Math.PI / 3 - Math.sqrt(3)).toFixed(3) + "。";
    };

    triangleToggle.addEventListener("change", update);
    update();
  };

  document.querySelectorAll('[data-viz="hexagon-segment"]').forEach(init);
})();
