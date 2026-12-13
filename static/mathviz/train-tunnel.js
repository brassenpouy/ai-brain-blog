(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const SCALE = 0.55;
  const template = `
    <div class="tt-app">
      <div class="tt-stage">
        <svg id="tt-svg" class="tt-svg" viewBox="0 0 720 360" role="img"
          aria-label="火车通过 800 米和 400 米隧道的距离"></svg>
      </div>
      <div class="tt-controls">
        <label>车长 L
          <input id="tt-length" type="range" min="50" max="200" step="10" value="80">
          <output id="tt-length-out">80 m</output>
        </label>
        <label>速度 v
          <input id="tt-speed" type="range" min="10" max="30" step="1" value="15">
          <output id="tt-speed-out">15 m/s</output>
        </label>
      </div>
      <p class="tt-readout" id="tt-readout" aria-live="polite"></p>
      <div class="tt-presets" role="group" aria-label="示例">
        <button type="button" data-length="80" data-speed="15">80 m / 15 m/s</button>
        <button type="button" data-length="100" data-speed="20">100 m / 20 m/s</button>
        <button type="button" data-length="120" data-speed="25">120 m / 25 m/s</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#tt-svg");
    const lengthInput = root.querySelector("#tt-length");
    const speedInput = root.querySelector("#tt-speed");
    const lengthOut = root.querySelector("#tt-length-out");
    const speedOut = root.querySelector("#tt-speed-out");

    const make = (tag, attrs = {}) => {
      const node = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([key, value]) => {
        node.setAttribute(key, String(value));
      });
      return node;
    };

    const rows = [
      { tunnel: 800, y: 100, title: "800 m 隧道" },
      { tunnel: 400, y: 230, title: "400 m 隧道" },
    ];
    rows.forEach((row) => {
      row.tunnelRect = make("rect", { x: 80, y: row.y, height: 34, rx: 4, class: "tt-tunnel" });
      row.trainRect = make("rect", { y: row.y, height: 34, rx: 4, class: "tt-train" });
      row.titleText = make("text", { x: 80, y: row.y - 14, class: "tt-title" });
      row.titleText.textContent = row.title;
      row.distanceText = make("text", { x: 80, y: row.y + 62, class: "tt-distance" });
      row.timeText = make("text", { x: 80, y: row.y + 82, class: "tt-time" });
      [row.tunnelRect, row.trainRect, row.titleText, row.distanceText, row.timeText].forEach((node) => svg.appendChild(node));
    });

    const update = () => {
      const length = Number.parseInt(lengthInput.value, 10) || 50;
      const speed = Number.parseInt(speedInput.value, 10) || 10;
      lengthInput.value = String(length);
      speedInput.value = String(speed);
      lengthOut.textContent = `${length} m`;
      speedOut.textContent = `${speed} m/s`;

      rows.forEach((row) => {
        const tunnelWidth = row.tunnel * SCALE;
        const trainWidth = length * SCALE;
        const time = (row.tunnel + length) / speed;
        row.tunnelRect.setAttribute("width", tunnelWidth);
        row.trainRect.setAttribute("x", 80 + tunnelWidth);
        row.trainRect.setAttribute("width", trainWidth);
        row.distanceText.textContent = `隧道 ${row.tunnel} + 车长 ${length} = ${row.tunnel + length} m`;
        row.timeText.textContent = `时间 = ${row.tunnel + length} ÷ ${speed} = ${time.toFixed(1)} s`;
      });

      const t800 = (800 + length) / speed;
      const t400 = (400 + length) / speed;
      const solved = Math.abs(t800 - 45) < 0.05 && Math.abs(t400 - 25) < 0.05;
      const readout = root.querySelector("#tt-readout");
      readout.dataset.solved = solved ? "true" : "false";
      readout.textContent =
        `车长 ${length} m，速度 ${speed} m/s：` +
        `800 m 隧道用 ${t800.toFixed(1)} s，400 m 隧道用 ${t400.toFixed(1)} s。` +
        (solved ? " 正好是 45 s 和 25 s，车长 100 m，速度 20 m/s。" : " 调整车长和速度，让两个时间分别变成 45 s 和 25 s。");
    };

    lengthInput.addEventListener("input", update);
    lengthInput.addEventListener("change", update);
    speedInput.addEventListener("input", update);
    speedInput.addEventListener("change", update);
    root.querySelectorAll("[data-length]").forEach((button) => {
      button.addEventListener("click", () => {
        lengthInput.value = button.dataset.length;
        speedInput.value = button.dataset.speed;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="train-tunnel"]').forEach(init);
})();
