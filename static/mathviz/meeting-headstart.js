(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const TOTAL = 36;
  const HEAD = 8;
  const SPEED_A = 4;
  const SPEED_B = 6;
  const X0 = 60;
  const X1 = 660;
  const Y = 150;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const mapX = (value) => X0 + (value / TOTAL) * (X1 - X0);

  const format = (value) => {
    const v = Object.is(value, -0) ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(1);
  };

  const template = `
    <div class="mh-app">
      <div class="mh-stage">
        <svg id="mh-svg" class="mh-svg" viewBox="0 0 720 250" role="img"
          aria-label="甲乙两地相距 36 千米，甲先走 2 小时，乙从另一端出发"></svg>
      </div>
      <div class="mh-controls">
        <label>乙出发后的时间
          <input id="mh-time" type="range" min="0" max="3" step="0.1" value="0">
          <output id="mh-time-out">0 h</output>
        </label>
      </div>
      <p class="mh-readout" id="mh-readout" aria-live="polite"></p>
      <div class="mh-presets" role="group" aria-label="示例">
        <button type="button" data-time="0">0 h</button>
        <button type="button" data-time="1">1 h</button>
        <button type="button" data-time="2.8">2.8 h</button>
        <button type="button" data-time="3">3 h</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#mh-svg");
    const timeInput = root.querySelector("#mh-time");
    const timeOut = root.querySelector("#mh-time-out");

    svg.appendChild(
      make("line", {
        x1: X0 - 30,
        y1: Y,
        x2: X1 + 30,
        y2: Y,
        class: "mh-axis",
      })
    );

    for (let value = 0; value <= TOTAL; value += 9) {
      const x = mapX(value);
      svg.appendChild(
        make("line", {
          x1: x,
          y1: Y - 6,
          x2: x,
          y2: Y + 6,
          class: "mh-tick",
        })
      );
      const label = make("text", {
        x,
        y: Y + 28,
        class: "mh-tick-label",
        "text-anchor": "middle",
      });
      label.textContent = String(value);
      svg.appendChild(label);
    }

    const headLine = make("line", {
      x1: mapX(0),
      y1: Y - 32,
      x2: mapX(HEAD),
      y2: Y - 32,
      class: "mh-head",
    });
    const headLabel = make("text", {
      x: (mapX(0) + mapX(HEAD)) / 2,
      y: Y - 40,
      class: "mh-head-label",
      "text-anchor": "middle",
    });
    headLabel.textContent = "甲先走 8 km";

    const aPoint = make("circle", { r: 8, cy: Y, class: "mh-point mh-a" });
    const bPoint = make("circle", { r: 8, cy: Y, class: "mh-point mh-b" });
    const aLabel = make("text", { class: "mh-label mh-label-a", "text-anchor": "middle" });
    const bLabel = make("text", { class: "mh-label mh-label-b", "text-anchor": "middle" });
    aLabel.textContent = "甲";
    bLabel.textContent = "乙";

    [headLine, headLabel, aPoint, bPoint, aLabel, bLabel].forEach((node) => svg.appendChild(node));

    const update = () => {
      const time = Number.parseFloat(timeInput.value) || 0;
      timeInput.value = String(time);
      timeOut.textContent = `${format(time)} h`;

      const a = HEAD + SPEED_A * time;
      const b = TOTAL - SPEED_B * time;
      const gap = Math.max(0, b - a);

      aPoint.setAttribute("cx", mapX(a));
      bPoint.setAttribute("cx", mapX(b));
      aLabel.setAttribute("x", mapX(a));
      aLabel.setAttribute("y", Y - 16);
      bLabel.setAttribute("x", mapX(b));
      bLabel.setAttribute("y", Y - 16);

      const met = gap < 0.05;
      const readout = root.querySelector("#mh-readout");
      readout.dataset.met = met ? "true" : "false";
      readout.textContent =
        `乙出发 ${format(time)} h 后：甲在 ${format(a)} km，乙在 ${format(b)} km，` +
        `两人相距 ${format(gap)} km。` +
        (met ? " 两人相遇。" : "");

      headLine.setAttribute("opacity", "1");
      headLabel.setAttribute("opacity", "1");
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

  document.querySelectorAll('[data-viz="meeting-headstart"]').forEach(init);
})();
