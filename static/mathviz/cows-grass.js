(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const G = 100;
  const GROWTH = 5;
  const MAX_DAYS = 20;
  const MAX_GRASS = 250;
  const X0 = 70;
  const X1 = 680;
  const Y0 = 40;
  const Y1 = 330;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const sx = (day) => X0 + (day / MAX_DAYS) * (X1 - X0);
  const sy = (grass) => Y1 - (grass / MAX_GRASS) * (Y1 - Y0);

  const format = (value) => {
    const v = Object.is(value, -0) ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(1);
  };

  const template = `
    <div class="cg-app">
      <div class="cg-stage">
        <svg id="cg-svg" class="cg-svg" viewBox="0 0 720 390" role="img"
          aria-label="草地总量与牛吃草的速度对比"></svg>
      </div>
      <div class="cg-controls">
        <label>牛的头数
          <input id="cg-cows" type="range" min="5" max="30" step="1" value="25">
          <output id="cg-cows-out">25 头</output>
        </label>
      </div>
      <p class="cg-readout" id="cg-readout" aria-live="polite"></p>
      <div class="cg-presets" role="group" aria-label="示例">
        <button type="button" data-cows="10">10 头</button>
        <button type="button" data-cows="15">15 头</button>
        <button type="button" data-cows="25">25 头</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#cg-svg");
    const cowsInput = root.querySelector("#cg-cows");
    const cowsOut = root.querySelector("#cg-cows-out");

    const clipId = `cg-clip-${Math.random().toString(36).slice(2)}`;
    svg.appendChild(
      make("rect", {
        x: X0,
        y: Y0,
        width: X1 - X0,
        height: Y1 - Y0,
        class: "cg-plot",
      })
    );

    const defs = make("defs");
    const clip = make("clipPath", { id: clipId });
    clip.appendChild(
      make("rect", {
        x: X0,
        y: Y0,
        width: X1 - X0,
        height: Y1 - Y0,
      })
    );
    defs.appendChild(clip);
    svg.appendChild(defs);

    svg.appendChild(
      make("line", {
        x1: X0,
        y1: Y1,
        x2: X1,
        y2: Y1,
        class: "cg-axis",
      })
    );
    svg.appendChild(
      make("line", {
        x1: X0,
        y1: Y0,
        x2: X0,
        y2: Y1,
        class: "cg-axis",
      })
    );

    for (let day = 0; day <= MAX_DAYS; day += 5) {
      const x = sx(day);
      svg.appendChild(make("line", { x1: x, y1: Y1 - 5, x2: x, y2: Y1 + 5, class: "cg-tick" }));
      const label = make("text", { x, y: Y1 + 24, class: "cg-tick-label", "text-anchor": "middle" });
      label.textContent = String(day);
      svg.appendChild(label);
    }
    for (let grass = 0; grass <= MAX_GRASS; grass += 50) {
      const y = sy(grass);
      svg.appendChild(make("line", { x1: X0 - 5, y1: y, x2: X0 + 5, y2: y, class: "cg-tick" }));
      const label = make("text", { x: X0 - 12, y: y + 4, class: "cg-tick-label", "text-anchor": "end" });
      label.textContent = String(grass);
      svg.appendChild(label);
    }

    const supply = make("line", {
      x1: sx(0),
      y1: sy(G),
      x2: sx(MAX_DAYS),
      y2: sy(G + GROWTH * MAX_DAYS),
      class: "cg-line cg-supply",
      "clip-path": `url(#${clipId})`,
    });
    const consumption = make("line", {
      x1: sx(0),
      y1: sy(0),
      x2: sx(MAX_DAYS),
      y2: sy(0),
      class: "cg-line cg-cows",
      "clip-path": `url(#${clipId})`,
    });
    svg.appendChild(supply);
    svg.appendChild(consumption);

    const point = make("circle", { r: 6, class: "cg-point" });
    const pointLabel = make("text", { class: "cg-point-label", "text-anchor": "middle" });
    svg.appendChild(point);
    svg.appendChild(pointLabel);

    const labelDays = make("text", { x: (X0 + X1) / 2, y: 382, class: "cg-axis-label", "text-anchor": "middle" });
    labelDays.textContent = "天数";
    svg.appendChild(labelDays);
    const labelGrass = make("text", {
      x: 18,
      y: (Y0 + Y1) / 2,
      class: "cg-axis-label",
      "text-anchor": "middle",
      transform: `rotate(-90 18 ${(Y0 + Y1) / 2})`,
    });
    labelGrass.textContent = "草量";
    svg.appendChild(labelGrass);

    svg.appendChild(make("rect", { x: X0 + 12, y: 12, width: 10, height: 10, class: "cg-legend-supply" }));
    const legendSupply = make("text", { x: X0 + 28, y: 22, class: "cg-legend" });
    legendSupply.textContent = "草地总量";
    svg.appendChild(legendSupply);
    svg.appendChild(make("rect", { x: X0 + 130, y: 12, width: 10, height: 10, class: "cg-legend-cows" }));
    const legendCows = make("text", { x: X0 + 146, y: 22, class: "cg-legend" });
    legendCows.textContent = "牛吃掉";
    svg.appendChild(legendCows);

    const update = () => {
      const cows = Number.parseInt(cowsInput.value, 10) || 25;
      cowsInput.value = String(cows);
      cowsOut.textContent = `${cows} 头`;

      consumption.setAttribute("x2", sx(MAX_DAYS));
      consumption.setAttribute("y2", sy(cows * MAX_DAYS));

      const t = cows > GROWTH ? G / (cows - GROWTH) : null;
      const readout = root.querySelector("#cg-readout");
      if (t && t <= MAX_DAYS) {
        const grass = G + GROWTH * t;
        point.setAttribute("cx", sx(t));
        point.setAttribute("cy", sy(grass));
        point.setAttribute("opacity", "1");
        pointLabel.setAttribute("x", sx(t));
        pointLabel.setAttribute("y", sy(grass) - 12);
        pointLabel.textContent = `${format(t)} 天`;
        readout.dataset.solved = cows === 25 ? "true" : "false";
        readout.textContent =
          `${cows} 头牛：草每天长 ${GROWTH}，牛每天吃 ${cows}；` +
          `100 + ${GROWTH}t = ${cows}t，解得 t = ${format(t)} 天。` +
          (cows === 25 ? " 25 头牛可以吃 5 天。" : "");
      } else {
        point.setAttribute("opacity", "0");
        pointLabel.textContent = "";
        readout.dataset.solved = "false";
        readout.textContent =
          `${cows} 头牛：牛每天吃 ${cows}，草每天只长 ${GROWTH}；` +
          "草的增长追不上消耗，方程没有正数解。";
      }
    };

    cowsInput.addEventListener("input", update);
    cowsInput.addEventListener("change", update);

    root.querySelectorAll("[data-cows]").forEach((button) => {
      button.addEventListener("click", () => {
        cowsInput.value = button.dataset.cows;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="cows-grass"]').forEach(init);
})();
