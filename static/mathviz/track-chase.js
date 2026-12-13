(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const CX = 240;
  const CY = 240;
  const R = 170;
  const TRACK = 400;
  const SPEED_A = 6;
  const SPEED_B = 4;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const position = (distance) => {
    const angle = ((distance / TRACK) * 360 * Math.PI) / 180;
    return {
      x: CX + R * Math.sin(angle),
      y: CY - R * Math.cos(angle),
    };
  };

  const format = (value) => {
    const v = Object.is(value, -0) ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(1);
  };

  const template = `
    <div class="tc-app">
      <div class="tc-stage">
        <svg id="tc-svg" class="tc-svg" viewBox="0 0 480 480" role="img"
          aria-label="400 米环形跑道，甲、乙两人的位置"></svg>
      </div>
      <div class="tc-controls">
        <label>时间
          <input id="tc-time" type="range" min="0" max="200" step="1" value="0">
          <output id="tc-time-out">0 s</output>
        </label>
      </div>
      <p class="tc-readout" id="tc-readout" aria-live="polite"></p>
      <div class="tc-presets" role="group" aria-label="示例">
        <button type="button" data-time="0">0 s</button>
        <button type="button" data-time="100">100 s</button>
        <button type="button" data-time="200">200 s</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#tc-svg");
    const timeInput = root.querySelector("#tc-time");
    const timeOut = root.querySelector("#tc-time-out");

    svg.appendChild(
      make("circle", {
        cx: CX,
        cy: CY,
        r: R,
        class: "tc-track",
      })
    );
    svg.appendChild(
      make("circle", {
        cx: CX,
        cy: CY,
        r: R - 10,
        class: "tc-inner",
      })
    );
    svg.appendChild(
      make("line", {
        x1: CX,
        y1: CY - R - 12,
        x2: CX,
        y2: CY - R + 12,
        class: "tc-start",
      })
    );

    const aDot = make("circle", { r: 9, class: "tc-runner tc-a" });
    const bDot = make("circle", { r: 9, class: "tc-runner tc-b" });
    const aLabel = make("text", { class: "tc-label tc-label-a", "text-anchor": "middle" });
    const bLabel = make("text", { class: "tc-label tc-label-b", "text-anchor": "middle" });
    aLabel.textContent = "甲";
    bLabel.textContent = "乙";

    [aDot, bDot, aLabel, bLabel].forEach((node) => svg.appendChild(node));

    const update = () => {
      const time = Number.parseFloat(timeInput.value) || 0;
      timeInput.value = String(time);
      timeOut.textContent = `${format(time)} s`;

      const da = SPEED_A * time;
      const db = SPEED_B * time;
      const gap = TRACK - ((da - db) % TRACK);
      const pa = position(da);
      const pb = position(db);

      aDot.setAttribute("cx", pa.x);
      aDot.setAttribute("cy", pa.y);
      bDot.setAttribute("cx", pb.x);
      bDot.setAttribute("cy", pb.y);
      aLabel.setAttribute("x", pa.x);
      aLabel.setAttribute("y", pa.y - 16);
      bLabel.setAttribute("x", pb.x);
      bLabel.setAttribute("y", pb.y + 26);

      const caught = time >= 200;
      let text =
        `t = ${format(time)} s：甲跑了 ${format(da)} m（${format(da / TRACK)} 圈），` +
        `乙跑了 ${format(db)} m（${format(db / TRACK)} 圈）。`;
      if (caught) {
        text += " 甲第一次追上乙：两人相差正好 400 m，也就是一圈。";
      } else {
        text += ` 甲还差 ${format(gap)} m 追上乙。`;
      }
      root.querySelector("#tc-readout").textContent = text;
      root.querySelector("#tc-readout").dataset.caught = caught ? "true" : "false";
    };

    timeInput.addEventListener("input", update);
    timeInput.addEventListener("change", update);

    root.querySelectorAll("[data-time]").forEach((button) => {
      button.addEventListener("click", () => {
        timeInput.value = button.dataset.time;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="track-chase"]').forEach(init);
})();
