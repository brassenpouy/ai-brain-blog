(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const RIVER_Y = 330;
  const AX = 190;
  const AY = 120;
  const BX = 510;
  const BY = 200;
  const AY2 = 2 * RIVER_Y - AY;
  const MIN_X = 80;
  const MAX_X = 620;

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const format = (value) => value.toFixed(1);

  const template = `
    <div class="rs-app">
      <div class="rs-stage">
        <svg id="rs-svg" class="rs-svg" viewBox="0 0 680 600" role="img"
          aria-label="河岸同侧有 A、B 两点，P 在河岸上，比较 PA 加 PB 的长度"></svg>
      </div>
      <div class="rs-controls">
        <label>P 在河岸上的位置
          <input id="rs-p" type="range" min="${MIN_X}" max="${MAX_X}" step="1" value="300">
          <output id="rs-p-out">300</output>
        </label>
        <label class="rs-toggle">
          <input id="rs-reflect" type="checkbox" checked>
          显示 A 关于河岸的对称点 A'
        </label>
      </div>
      <p class="rs-readout" id="rs-readout" aria-live="polite"></p>
      <div class="rs-presets" role="group" aria-label="示例">
        <button type="button" data-x="240">P 偏左</button>
        <button type="button" data-x="300">P 在中间</button>
        <button type="button" data-x="460">P 偏右</button>
        <button type="button" data-min="1">最短位置</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#rs-svg");
    const pInput = root.querySelector("#rs-p");
    const pOut = root.querySelector("#rs-p-out");
    const reflect = root.querySelector("#rs-reflect");

    const minX = AX + ((RIVER_Y - AY2) / (BY - AY2)) * (BX - AX);

    const river = make("line", { class: "rs-river" });
    const guide = make("line", { class: "rs-guide" });
    const ap = make("line", { class: "rs-seg rs-seg-ap" });
    const pb = make("line", { class: "rs-seg rs-seg-pb" });
    const ap2 = make("line", { class: "rs-seg rs-seg-ap2" });
    const pMark = make("circle", { r: 7, class: "rs-point rs-point-p" });
    const aMark = make("circle", { r: 7, class: "rs-point rs-point-a" });
    const bMark = make("circle", { r: 7, class: "rs-point rs-point-b" });
    const a2Mark = make("circle", { r: 7, class: "rs-point rs-point-a2" });

    const aLabel = make("text", { class: "rs-label", "text-anchor": "end" });
    const bLabel = make("text", { class: "rs-label", "text-anchor": "start" });
    const pLabel = make("text", { class: "rs-label", "text-anchor": "middle" });
    const a2Label = make("text", { class: "rs-label", "text-anchor": "end" });
    aLabel.textContent = "A";
    bLabel.textContent = "B";
    pLabel.textContent = "P";
    a2Label.textContent = "A'";

    const riverLabel = make("text", { class: "rs-river-label", "text-anchor": "end" });
    riverLabel.textContent = "河岸 l";

    [river, guide, ap, pb, ap2, pMark, aMark, bMark, a2Mark,
      aLabel, bLabel, pLabel, a2Label, riverLabel].forEach((node) => svg.appendChild(node));

    const update = () => {
      const px = Number.parseFloat(pInput.value) || MIN_X;
      pInput.value = String(px);
      pOut.textContent = String(px);

      river.setAttribute("x1", 50);
      river.setAttribute("y1", RIVER_Y);
      river.setAttribute("x2", 640);
      river.setAttribute("y2", RIVER_Y);

      guide.setAttribute("x1", AX);
      guide.setAttribute("y1", AY2);
      guide.setAttribute("x2", BX);
      guide.setAttribute("y2", BY);

      ap.setAttribute("x1", AX);
      ap.setAttribute("y1", AY);
      ap.setAttribute("x2", px);
      ap.setAttribute("y2", RIVER_Y);

      pb.setAttribute("x1", px);
      pb.setAttribute("y1", RIVER_Y);
      pb.setAttribute("x2", BX);
      pb.setAttribute("y2", BY);

      ap2.setAttribute("x1", AX);
      ap2.setAttribute("y1", AY2);
      ap2.setAttribute("x2", px);
      ap2.setAttribute("y2", RIVER_Y);

      aMark.setAttribute("cx", AX);
      aMark.setAttribute("cy", AY);
      bMark.setAttribute("cx", BX);
      bMark.setAttribute("cy", BY);
      pMark.setAttribute("cx", px);
      pMark.setAttribute("cy", RIVER_Y);
      a2Mark.setAttribute("cx", AX);
      a2Mark.setAttribute("cy", AY2);

      aLabel.setAttribute("x", AX - 14);
      aLabel.setAttribute("y", AY + 5);
      bLabel.setAttribute("x", BX + 14);
      bLabel.setAttribute("y", BY + 5);
      pLabel.setAttribute("x", px);
      pLabel.setAttribute("y", RIVER_Y + 28);
      a2Label.setAttribute("x", AX - 14);
      a2Label.setAttribute("y", AY2 + 5);
      riverLabel.setAttribute("x", 640);
      riverLabel.setAttribute("y", RIVER_Y - 12);

      const pa = Math.hypot(px - AX, RIVER_Y - AY);
      const pbLen = Math.hypot(px - BX, RIVER_Y - BY);
      const sum = pa + pbLen;
      const minSum = Math.hypot(BX - AX, BY - AY2);
      const atMin = Math.abs(px - minX) <= 2.5;
      const showReflect = reflect.checked;

      guide.style.display = showReflect ? "" : "none";
      ap2.style.display = showReflect ? "" : "none";
      a2Mark.style.display = showReflect ? "" : "none";
      a2Label.style.display = showReflect ? "" : "none";

      root.querySelector("#rs-readout").dataset.min = atMin ? "true" : "false";
      root.querySelector("#rs-readout").textContent =
        `P 在河岸上，PA = ${format(pa)}，PB = ${format(pbLen)}，PA + PB = ${format(sum)}。` +
        (showReflect
          ? ` 对称后 PA = PA'，所以 PA + PB = PA' + PB；` +
            (atMin
              ? `A'、P、B 共线，达到最小值 ${format(minSum)}。`
              : `最小值是 ${format(minSum)}，拖动 P 让 A'、P、B 共线。`)
          : " 勾选对称点，看看 PA 被搬到了哪里。");
    };

    pInput.addEventListener("input", update);
    pInput.addEventListener("change", update);
    reflect.addEventListener("change", update);

    root.querySelectorAll("[data-x]").forEach((button) => {
      button.addEventListener("click", () => {
        pInput.value = button.dataset.x;
        update();
      });
    });
    root.querySelectorAll("[data-min]").forEach((button) => {
      button.addEventListener("click", () => {
        pInput.value = String(minX);
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="river-shortest-path"]').forEach(init);
})();
