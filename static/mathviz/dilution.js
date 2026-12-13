(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const SALT = 40;
  const ORIGINAL = 200;
  const TARGET = 10;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => {
    const v = Object.is(value, -0) ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(1);
  };

  const template = `
    <div class="co-app">
      <div class="co-stage">
        <svg id="co-svg" class="co-svg" viewBox="0 0 720 370" role="img"
          aria-label="原盐水和加水后的盐水浓度对比"></svg>
      </div>
      <div class="co-controls">
        <label>加水量
          <input id="co-water" type="range" min="0" max="300" step="10" value="0">
          <output id="co-water-out">0 g</output>
        </label>
      </div>
      <p class="co-readout" id="co-readout" aria-live="polite"></p>
      <div class="co-presets" role="group" aria-label="示例">
        <button type="button" data-water="0">0 g</button>
        <button type="button" data-water="100">100 g</button>
        <button type="button" data-water="200">200 g</button>
        <button type="button" data-water="300">300 g</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#co-svg");
    const waterInput = root.querySelector("#co-water");
    const waterOut = root.querySelector("#co-water-out");

    const beakers = [
      { x: 110, label: "原溶液", water: 160 },
      { x: 450, label: "加水后", water: 160 },
    ];

    beakers.forEach((beaker) => {
      beaker.outline = make("path", {
        d: `M ${beaker.x} 90 V 290 H ${beaker.x + 160} V 90`,
        class: "co-beaker",
      });
      beaker.liquid = make("rect", {
        x: beaker.x + 3,
        width: 154,
        y: 290,
        height: 0,
        class: "co-liquid",
      });
      beaker.title = make("text", {
        x: beaker.x + 80,
        y: 68,
        class: "co-title",
        "text-anchor": "middle",
      });
      beaker.title.textContent = beaker.label;
      beaker.info = make("text", {
        x: beaker.x + 80,
        y: 322,
        class: "co-info",
        "text-anchor": "middle",
      });
      beaker.saltDots = [];
      for (let i = 0; i < 8; i += 1) {
        beaker.saltDots.push(
          make("circle", {
            r: 3,
            class: "co-salt",
          })
        );
      }
      svg.appendChild(beaker.outline);
      svg.appendChild(beaker.liquid);
      beaker.saltDots.forEach((dot) => svg.appendChild(dot));
      svg.appendChild(beaker.title);
      svg.appendChild(beaker.info);
    });

    const update = () => {
      const added = Number.parseFloat(waterInput.value) || 0;
      waterInput.value = String(added);
      waterOut.textContent = `${format(added)} g`;

      const total = ORIGINAL + added;
      const concentration = (SALT / total) * 100;

      beakers.forEach((beaker, index) => {
        const mass = index === 0 ? ORIGINAL : total;
        const height = Math.min(200, (mass / 500) * 200);
        const y = 290 - height;
        beaker.liquid.setAttribute("y", y);
        beaker.liquid.setAttribute("height", height);
        beaker.info.textContent =
          index === 0
            ? `200 g，20%`
            : `${format(total)} g，${format(concentration)}%`;

        beaker.saltDots.forEach((dot, i) => {
          const col = i % 4;
          const row = Math.floor(i / 4);
          dot.setAttribute("cx", beaker.x + 30 + col * 34);
          dot.setAttribute("cy", y + 22 + row * Math.max(18, (height - 36) / 2));
          dot.setAttribute("opacity", height < 20 ? "0" : "1");
        });
      });

      const solved = Math.abs(concentration - TARGET) < 0.01;
      const readout = root.querySelector("#co-readout");
      readout.dataset.solved = solved ? "true" : "false";
      readout.textContent =
        `盐有 ${SALT} g，加水 ${format(added)} g 后，总质量是 ${format(total)} g，` +
        `浓度是 ${format(concentration)}%。` +
        (solved
          ? " 浓度正好是 10%，需要加水 200 g。"
          : ` 目标浓度是 10%，还${concentration > TARGET ? "需要继续加水" : "可以少加一点水"}。`);
    };

    waterInput.addEventListener("input", update);
    waterInput.addEventListener("change", update);

    root.querySelectorAll("[data-water]").forEach((button) => {
      button.addEventListener("click", () => {
        waterInput.value = button.dataset.water;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="dilution"]').forEach(init);
})();
