(() => {
  "use strict";

  const gcd = (a, b) => {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      [a, b] = [b, a % b];
    }
    return a || 1;
  };

  const simplify = (n, d) => {
    const g = gcd(n, d);
    return { n: n / g, d: d / g, g };
  };

  const fraction = (n, d) => (d === 1 ? String(n) : `${n}/${d}`);

  const decimal = (n, d) => {
    if (d === 1) {
      return String(n);
    }
    return (n / d).toFixed(8).replace(/0+$/, "").replace(/\.$/, "") + "…";
  };

  const overline = (value) => `<span class="rd-over">${value}</span>`;

  const template = `
    <div class="rd-display" id="rd-display"></div>
    <div class="rd-controls">
      <label>前面的数字
        <input id="rd-prefix" type="text" inputmode="numeric" maxlength="3" placeholder="可空">
      </label>
      <label>重复部分
        <input id="rd-block" type="text" inputmode="numeric" maxlength="4" value="3">
      </label>
    </div>
    <svg id="rd-svg" class="rd-svg" viewBox="0 0 720 170" role="img" aria-label="循环小数在数轴上的位置"></svg>
    <div class="rd-results" aria-live="polite">
      <p id="rd-value"></p>
      <div class="rd-steps" id="rd-steps"></div>
    </div>
    <div class="rd-presets" role="group" aria-label="示例">
      <button type="button" data-prefix="" data-block="3">0.333…</button>
      <button type="button" data-prefix="" data-block="36">0.3636…</button>
      <button type="button" data-prefix="1" data-block="6">0.1666…</button>
      <button type="button" data-prefix="" data-block="9">0.999…</button>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const $ = (selector) => root.querySelector(selector);
    const prefixInput = $("#rd-prefix");
    const blockInput = $("#rd-block");
    const svg = $("#rd-svg");

    const NS = "http://www.w3.org/2000/svg";
    const make = (tag, attrs = {}) => {
      const node = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([key, value]) => {
        node.setAttribute(key, String(value));
      });
      return node;
    };

    const axis = make("line", {
      x1: 40,
      y1: 95,
      x2: 680,
      y2: 95,
      class: "rd-axis",
    });
    svg.appendChild(axis);

    const fill = make("rect", {
      x: 40,
      y: 91,
      width: 0,
      height: 8,
      class: "rd-fill",
    });
    svg.appendChild(fill);

    const ticks = [0, 0.25, 0.5, 0.75, 1];
    ticks.forEach((value) => {
      const x = 40 + value * 640;
      svg.appendChild(
        make("line", {
          x1: x,
          y1: 88,
          x2: x,
          y2: 102,
          class: "rd-tick",
        })
      );
      const label = make("text", {
        x,
        y: 124,
        class: "rd-tick-label",
        "text-anchor": "middle",
      });
      label.textContent = value === 0 ? "0" : value === 1 ? "1" : `${value}`;
      svg.appendChild(label);
    });

    const point = make("circle", {
      r: 7,
      cy: 95,
      class: "rd-point",
    });
    const pointLabel = make("text", {
      y: 66,
      class: "rd-point-label",
      "text-anchor": "middle",
    });
    svg.appendChild(point);
    svg.appendChild(pointLabel);

    const sanitize = (value, max) => {
      const digits = value.replace(/\D+/g, "").slice(0, max);
      return digits;
    };

    const update = () => {
      const prefix = sanitize(prefixInput.value, 3);
      const block = sanitize(blockInput.value, 4) || "3";
      prefixInput.value = prefix;
      blockInput.value = block;

      const p = prefix.length;
      const k = block.length;
      const prefixValue = Number(prefix || 0);
      const blockValue = Number(block);
      const shifted = Number(prefix + block);
      const numerator = shifted - prefixValue;
      const denominator = 10 ** (p + k) - 10 ** p;
      const simplified = simplify(numerator, denominator);
      const value = numerator / denominator;

      const display =
        `x = 0.` + (p ? prefix : "") + overline(block);
      $("#rd-display").innerHTML = display;

      const x = 40 + Math.min(1, Math.max(0, value)) * 640;
      fill.setAttribute("width", String(x - 40));
      point.setAttribute("cx", String(x));
      pointLabel.setAttribute("x", String(x));
      pointLabel.textContent = fraction(simplified.n, simplified.d);

      $("#rd-value").textContent =
        `${display.replace(/<[^>]+>/g, "")} = ${fraction(simplified.n, simplified.d)} = ${decimal(
          simplified.n,
          simplified.d
        )}`;

      const steps = [];
      steps.push(`x = 0.${p ? prefix : ""}${overline(block)}`);

      if (p > 0) {
        steps.push(`10^${p} x = ${prefix}.${overline(block)}`);
        steps.push(`10^${p + k} x = ${prefix}${block}.${overline(block)}`);
        steps.push(
          `(10^${p + k} - 10^${p}) x = ${prefix}${block} - ${prefix} = ${numerator}`
        );
      } else {
        steps.push(`10^${k} x = ${block}.${overline(block)}`);
        steps.push(`(10^${k} - 1) x = ${block}`);
      }

      steps.push(`x = ${numerator} / ${denominator} = ${fraction(simplified.n, simplified.d)}`);
      $("#rd-steps").innerHTML = steps.map((step) => `<p>${step}</p>`).join("");
    };

    [prefixInput, blockInput].forEach((input) => {
      input.addEventListener("input", update);
      input.addEventListener("change", update);
    });

    root.querySelectorAll("[data-preset]").forEach((button) => {
      button.addEventListener("click", () => {
        prefixInput.value = button.dataset.prefix || "";
        blockInput.value = button.dataset.block || "3";
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="repeating-decimal"]').forEach(init);
})();
