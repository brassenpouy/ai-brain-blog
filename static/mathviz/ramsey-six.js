(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const CX = 320;
  const CY = 230;
  const R = 160;
  const NAMES = ["A", "B", "C", "D", "E", "F"];

  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, String(value));
    });
    return node;
  };

  const pairs = [];
  for (let i = 0; i < 6; i += 1) {
    for (let j = i + 1; j < 6; j += 1) {
      pairs.push([i, j]);
    }
  }

  const triples = [];
  for (let i = 0; i < 6; i += 1) {
    for (let j = i + 1; j < 6; j += 1) {
      for (let k = j + 1; k < 6; k += 1) {
        triples.push([i, j, k]);
      }
    }
  }

  const edgeIndex = (i, j) => pairs.findIndex(([a, b]) => (a === i && b === j) || (a === j && b === i));

  const template = `
    <div class="rm-app">
      <div class="rm-stage">
        <svg id="rm-svg" class="rm-svg" viewBox="0 0 640 460" role="img"
          aria-label="六个点，两两之间用红线或蓝线连接"></svg>
      </div>
      <div class="rm-legend">
        <span><i class="rm-dot rm-red"></i>认识</span>
        <span><i class="rm-dot rm-blue"></i>不认识</span>
        <span class="rm-legend-note">点线可以切换关系</span>
      </div>
      <p class="rm-readout" id="rm-readout" aria-live="polite"></p>
      <div class="rm-presets">
        <button type="button" id="rm-random">换一组关系</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const svg = root.querySelector("#rm-svg");
    const nodes = [];
    for (let i = 0; i < 6; i += 1) {
      const angle = -Math.PI / 2 + i * Math.PI / 3;
      nodes.push([CX + R * Math.cos(angle), CY + R * Math.sin(angle)]);
    }

    const colors = new Array(pairs.length).fill(0);
    const visLines = [];
    const hitLines = [];

    pairs.forEach(([i, j], index) => {
      const vis = make("line", {
        x1: nodes[i][0],
        y1: nodes[i][1],
        x2: nodes[j][0],
        y2: nodes[j][1],
        class: "rm-edge",
      });
      const hit = make("line", {
        x1: nodes[i][0],
        y1: nodes[i][1],
        x2: nodes[j][0],
        y2: nodes[j][1],
        class: "rm-hit",
      });
      vis.dataset.index = String(index);
      hit.dataset.index = String(index);
      visLines.push(vis);
      hitLines.push(hit);
      svg.appendChild(vis);
      svg.appendChild(hit);
    });

    const nodeCircles = [];
    const nodeLabels = [];
    NAMES.forEach((name, i) => {
      const circle = make("circle", {
        cx: nodes[i][0],
        cy: nodes[i][1],
        r: 22,
        class: "rm-node",
      });
      const label = make("text", {
        x: nodes[i][0],
        y: nodes[i][1] + 5,
        class: "rm-node-label",
        "text-anchor": "middle",
      });
      label.textContent = name;
      nodeCircles.push(circle);
      nodeLabels.push(label);
      svg.appendChild(circle);
      svg.appendChild(label);
    });

    const findTriangle = () => {
      for (const [i, j, k] of triples) {
        const c1 = colors[edgeIndex(i, j)];
        const c2 = colors[edgeIndex(i, k)];
        const c3 = colors[edgeIndex(j, k)];
        if (c1 === c2 && c2 === c3) {
          return { triple: [i, j, k], color: c1 };
        }
      }
      return null;
    };

    const update = () => {
      visLines.forEach((line, index) => {
        line.classList.toggle("rm-red", colors[index] === 0);
        line.classList.toggle("rm-blue", colors[index] === 1);
      });

      const found = findTriangle();
      nodeCircles.forEach((circle) => circle.classList.remove("rm-found"));
      visLines.forEach((line) => line.classList.remove("rm-found-edge"));

      if (found) {
        const { triple, color } = found;
        triple.forEach((i) => nodeCircles[i].classList.add("rm-found"));
        for (let a = 0; a < 3; a += 1) {
          for (let b = a + 1; b < 3; b += 1) {
            visLines[edgeIndex(triple[a], triple[b])].classList.add("rm-found-edge");
          }
        }
        const names = triple.map((i) => NAMES[i]).join("、");
        root.querySelector("#rm-readout").textContent =
          color === 0
            ? `${names} 三个人互相认识。`
            : `${names} 三个人互相不认识。`;
      } else {
        root.querySelector("#rm-readout").textContent = "没有找到同色三角形。";
      }
    };

    const randomize = () => {
      colors.forEach((_, index) => {
        colors[index] = Math.random() < 0.5 ? 0 : 1;
      });
      update();
    };

    hitLines.forEach((line) => {
      line.addEventListener("click", () => {
        const index = Number.parseInt(line.dataset.index, 10);
        colors[index] = colors[index] === 0 ? 1 : 0;
        update();
      });
    });

    root.querySelector("#rm-random").addEventListener("click", randomize);
    randomize();
  };

  document.querySelectorAll('[data-viz="ramsey-six"]').forEach(init);
})();
