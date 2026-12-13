(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const CX = 190;
  const CY = 190;
  const R = 150;

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  const format = (value) => {
    const v = Object.is(value, -0) ? 0 : value;
    return Number.isInteger(v) ? String(v) : v.toFixed(1);
  };

  const point = (angle, radius) => {
    const rad = (angle * Math.PI) / 180;
    return {
      x: CX + radius * Math.sin(rad),
      y: CY - radius * Math.cos(rad),
    };
  };

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const template = `
    <div class="cl-app">
    <div class="cl-stage">
      <svg id="cl-svg" class="cl-svg" viewBox="0 0 380 380" role="img"
        aria-label="可调的钟面，显示时针、分针和夹角"></svg>
    </div>
    <div class="cl-controls">
      <label>时
        <input id="cl-hour" type="range" min="1" max="12" step="1" value="3">
        <output id="cl-hour-out">3</output>
      </label>
      <label>分
        <input id="cl-minute" type="range" min="0" max="59" step="1" value="20">
        <output id="cl-minute-out">20</output>
      </label>
    </div>
    <p class="cl-readout" id="cl-readout" aria-live="polite"></p>
    <div class="cl-presets" role="group" aria-label="示例">
      <button type="button" data-hour="3" data-minute="20">3:20</button>
      <button type="button" data-hour="3" data-minute="30">3:30</button>
      <button type="button" data-hour="3" data-minute="45">3:45</button>
      <button type="button" data-hour="9" data-minute="0">9:00</button>
    </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#cl-svg");
    const hourInput = root.querySelector("#cl-hour");
    const minuteInput = root.querySelector("#cl-minute");
    const hourOut = root.querySelector("#cl-hour-out");
    const minuteOut = root.querySelector("#cl-minute-out");

    svg.appendChild(
      make("circle", {
        cx: CX,
        cy: CY,
        r: R,
        class: "cl-face",
      })
    );

    for (let i = 0; i < 12; i += 1) {
      const angle = i * 30;
      const outer = point(angle, R);
      const inner = point(angle, R - 12);
      svg.appendChild(
        make("line", {
          x1: inner.x,
          y1: inner.y,
          x2: outer.x,
          y2: outer.y,
          class: "cl-tick",
        })
      );
      if (i % 3 === 0) {
        const label = point(angle, R - 28);
        const text = make("text", {
          x: label.x,
          y: label.y + 5,
          class: "cl-num",
          "text-anchor": "middle",
        });
        text.textContent = String(i === 0 ? 12 : i);
        svg.appendChild(text);
      }
    }

    const hourHand = make("line", {
      x1: CX,
      y1: CY,
      x2: CX,
      y2: CY,
      class: "cl-hand cl-hand-hour",
    });
    const minuteHand = make("line", {
      x1: CX,
      y1: CY,
      x2: CX,
      y2: CY,
      class: "cl-hand cl-hand-minute",
    });
    const arc = make("path", { class: "cl-arc" });
    const angleLabel = make("text", {
      class: "cl-angle",
      "text-anchor": "middle",
    });
    const center = make("circle", {
      cx: CX,
      cy: CY,
      r: 5,
      class: "cl-center",
    });

    svg.appendChild(hourHand);
    svg.appendChild(minuteHand);
    svg.appendChild(arc);
    svg.appendChild(angleLabel);
    svg.appendChild(center);

    const update = () => {
      const hour = clamp(Number.parseInt(hourInput.value, 10) || 12, 1, 12);
      const minute = clamp(Number.parseInt(minuteInput.value, 10) || 0, 0, 59);
      hourInput.value = String(hour);
      minuteInput.value = String(minute);
      hourOut.textContent = String(hour);
      minuteOut.textContent = String(minute).padStart(2, "0");

      const hourAngle = (hour % 12) * 30 + minute * 0.5;
      const minuteAngle = minute * 6;
      const signed = ((hourAngle - minuteAngle + 540) % 360) - 180;
      const angle = Math.abs(signed);

      const hourEnd = point(hourAngle, 84);
      const minuteEnd = point(minuteAngle, 118);
      hourHand.setAttribute("x2", hourEnd.x);
      hourHand.setAttribute("y2", hourEnd.y);
      minuteHand.setAttribute("x2", minuteEnd.x);
      minuteHand.setAttribute("y2", minuteEnd.y);

      if (angle < 0.5) {
        arc.setAttribute("d", "");
        angleLabel.textContent = "";
      } else {
        const start = point(minuteAngle, 56);
        const end = point(minuteAngle + signed, 56);
        const sweep = signed > 0 ? 1 : 0;
        arc.setAttribute(
          "d",
          `M ${start.x} ${start.y} A 56 56 0 0 ${sweep} ${end.x} ${end.y}`
        );
        const mid = point(minuteAngle + signed / 2, 76);
        angleLabel.setAttribute("x", mid.x);
        angleLabel.setAttribute("y", mid.y + 5);
        angleLabel.textContent = `${format(angle)}°`;
      }

      root.querySelector("#cl-readout").textContent =
        `${hour}:${String(minute).padStart(2, "0")}：分针 ${format(minuteAngle)}°，` +
        `时针 ${format(hourAngle)}°，较小夹角 ${format(angle)}°。`;
    };

    [hourInput, minuteInput].forEach((input) => {
      input.addEventListener("input", update);
      input.addEventListener("change", update);
    });

    root.querySelectorAll("[data-hour]").forEach((button) => {
      button.addEventListener("click", () => {
        hourInput.value = button.dataset.hour;
        minuteInput.value = button.dataset.minute;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="clock-angle"]').forEach(init);
})();
