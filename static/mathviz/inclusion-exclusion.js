(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const template = `
    <div class="iex-app">
      <div class="iex-stage">
        <svg id="iex-svg" class="iex-svg" viewBox="0 0 720 520" role="img"
          aria-label="能被 2、3、5 整除的数的集合"></svg>
      </div>
      <div class="iex-controls">
        <label>范围 1 到 N
          <input id="iex-n" type="range" min="100" max="1000" step="100" value="1000">
          <output id="iex-n-out">1000</output>
        </label>
      </div>
      <p class="iex-readout" id="iex-readout" aria-live="polite"></p>
      <div class="iex-presets" role="group" aria-label="示例">
        <button type="button" data-n="100">100</button>
        <button type="button" data-n="500">500</button>
        <button type="button" data-n="1000">1000</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#iex-svg");
    const nInput = root.querySelector("#iex-n");
    const nOut = root.querySelector("#iex-n-out");

    const make = (tag, attrs = {}) => {
      const node = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([key, value]) => {
        node.setAttribute(key, String(value));
      });
      return node;
    };

    const circles = [
      { cx: 300, cy: 245, r: 155, label: "2", cls: "iex-circle iex-circle-a" },
      { cx: 420, cy: 245, r: 155, label: "3", cls: "iex-circle iex-circle-b" },
      { cx: 360, cy: 340, r: 155, label: "5", cls: "iex-circle iex-circle-c" },
    ];
    circles.forEach((circle) => {
      svg.appendChild(make("circle", { cx: circle.cx, cy: circle.cy, r: circle.r, class: circle.cls }));
      const label = make("text", {
        x: circle.cx + (circle.label === "2" ? -168 : circle.label === "3" ? 168 : 0),
        y: circle.cy + (circle.label === "5" ? 178 : -168),
        class: "iex-set-label",
        "text-anchor": "middle",
      });
      label.textContent = circle.label;
      svg.appendChild(label);
    });

    const positions = {
      onlyA: [235, 230],
      onlyB: [485, 230],
      onlyC: [360, 390],
      ab: [360, 185],
      ac: [285, 315],
      bc: [435, 315],
      abc: [360, 280],
    };
    const fields = {};
    Object.entries(positions).forEach(([key, [x, y]]) => {
      const value = make("text", { x, y, class: "iex-count", "text-anchor": "middle" });
      fields[key] = value;
      svg.appendChild(value);
    });

    const update = () => {
      const n = Number.parseInt(nInput.value, 10) || 1000;
      nInput.value = String(n);
      nOut.textContent = String(n);

      const a = Math.floor(n / 2);
      const b = Math.floor(n / 3);
      const c = Math.floor(n / 5);
      const ab = Math.floor(n / 6);
      const ac = Math.floor(n / 10);
      const bc = Math.floor(n / 15);
      const abc = Math.floor(n / 30);

      const values = {
        onlyA: a - ab - ac + abc,
        onlyB: b - ab - bc + abc,
        onlyC: c - ac - bc + abc,
        ab: ab - abc,
        ac: ac - abc,
        bc: bc - abc,
        abc,
      };
      Object.entries(values).forEach(([key, value]) => {
        fields[key].textContent = String(value);
      });

      const total = Object.values(values).reduce((sum, value) => sum + value, 0);
      const readout = root.querySelector("#iex-readout");
      readout.dataset.n1000 = n === 1000 ? "true" : "false";
      readout.textContent =
        `1 到 ${n}：|2| = ${a}，|3| = ${b}，|5| = ${c}；` +
        `交集：2∩3 = ${ab}，2∩5 = ${ac}，3∩5 = ${bc}，2∩3∩5 = ${abc}。` +
        `至少被一个数整除的个数 = ${a} + ${b} + ${c} - ${ab} - ${ac} - ${bc} + ${abc} = ${total}。`;
    };

    nInput.addEventListener("input", update);
    nInput.addEventListener("change", update);
    root.querySelectorAll("[data-n]").forEach((button) => {
      button.addEventListener("click", () => {
        nInput.value = button.dataset.n;
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="inclusion-exclusion"]').forEach(init);
})();
