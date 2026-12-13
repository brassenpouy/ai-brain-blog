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

  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  const simplify = (n, d) => {
    const g = gcd(n, d);
    return { n: n / g, d: d / g, g };
  };

  const mixed = (n, d) => {
    if (n < d) {
      return `${n}/${d}`;
    }
    const whole = Math.floor(n / d);
    const rem = n % d;
    return rem ? `${whole} ${rem}/${d}` : String(whole);
  };

  const decimal = (n, d) => {
    const s = (n / d).toFixed(3);
    return s.replace(/0+$/, "").replace(/\.$/, "");
  };

  const compare = (a, b, c, d) => {
    const left = a * d;
    const right = c * b;
    return left === right ? 0 : left > right ? 1 : -1;
  };

  const renderBars = (root, n, d) => {
    root.textContent = "";
    const whole = Math.floor(n / d);
    const rem = n % d;
    const count = Math.max(1, whole + (rem ? 1 : 0));

    for (let i = 0; i < count; i += 1) {
      const bar = document.createElement("div");
      bar.className = "fl-bar";
      bar.setAttribute("role", "img");
      bar.setAttribute("aria-label", `第 ${i + 1} 条，每份是 1/${d}`);
      for (let j = 0; j < d; j += 1) {
        const seg = document.createElement("span");
        seg.className = "fl-seg";
        if (i < whole || (i === whole && j < rem)) {
          seg.classList.add("is-filled");
        }
        bar.appendChild(seg);
      }
      root.appendChild(bar);
    }
  };

  const template = `
    <div class="fl-grid">
      <section class="fl-card fl-card-a">
        <div class="fl-card-title"><span class="fl-dot"></span><h3>分数 A</h3></div>
        <div class="fl-inputs">
          <label>分子<input id="fl-a-num" type="number" inputmode="numeric" min="1" max="64" step="1" value="12"></label>
          <label>分母<input id="fl-a-den" type="number" inputmode="numeric" min="2" max="24" step="1" value="16"></label>
        </div>
        <div class="fl-bars" id="fl-a-bars"></div>
        <p class="fl-eq" id="fl-a-eq"></p>
      </section>
      <section class="fl-card fl-card-b">
        <div class="fl-card-title"><span class="fl-dot"></span><h3>分数 B</h3></div>
        <div class="fl-inputs">
          <label>分子<input id="fl-b-num" type="number" inputmode="numeric" min="1" max="64" step="1" value="3"></label>
          <label>分母<input id="fl-b-den" type="number" inputmode="numeric" min="2" max="24" step="1" value="4"></label>
        </div>
        <div class="fl-bars" id="fl-b-bars"></div>
        <p class="fl-eq" id="fl-b-eq"></p>
      </section>
    </div>
    <div class="fl-results" aria-live="polite">
      <section class="fl-result">
        <h3>约分</h3>
        <p id="fl-reduce"></p>
      </section>
      <section class="fl-result">
        <h3>通分与比较</h3>
        <p id="fl-common"></p>
        <p class="fl-verdict" id="fl-compare"></p>
      </section>
    </div>
    <div class="fl-presets" role="group" aria-label="示例">
      <button type="button" data-preset="equiv">12/16 与 3/4</button>
      <button type="button" data-preset="compare">2/3 与 3/5</button>
      <button type="button" data-preset="improper">53/8 与 13/2</button>
    </div>
    <p class="fl-hint">分数条里的每一小格是分母分之一。整条涂满表示 1；假分数会显示成多条。</p>
  `;

  const readInput = (input, min, max, fallback) => {
    const value = Number.parseInt(input.value, 10);
    return Number.isFinite(value) ? clamp(value, min, max) : fallback;
  };

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const $ = (selector) => root.querySelector(selector);
    const inputs = {
      an: $("#fl-a-num"),
      ad: $("#fl-a-den"),
      bn: $("#fl-b-num"),
      bd: $("#fl-b-den"),
    };

    const update = () => {
      const a = {
        n: readInput(inputs.an, 1, 64, 12),
        d: readInput(inputs.ad, 2, 24, 16),
      };
      const b = {
        n: readInput(inputs.bn, 1, 64, 3),
        d: readInput(inputs.bd, 2, 24, 4),
      };

      inputs.an.value = String(a.n);
      inputs.ad.value = String(a.d);
      inputs.bn.value = String(b.n);
      inputs.bd.value = String(b.d);

      renderBars($("#fl-a-bars"), a.n, a.d);
      renderBars($("#fl-b-bars"), b.n, b.d);

      const sa = simplify(a.n, a.d);
      const sb = simplify(b.n, b.d);

      $("#fl-a-eq").textContent =
        `A = ${a.n}/${a.d} = ${mixed(sa.n, sa.d)} = ${decimal(a.n, a.d)}`;
      $("#fl-b-eq").textContent =
        `B = ${b.n}/${b.d} = ${mixed(sb.n, sb.d)} = ${decimal(b.n, b.d)}`;

      const aReduce =
        sa.g === 1
          ? `A = ${a.n}/${a.d} 已经是最简分数`
          : `A：gcd(${a.n}, ${a.d}) = ${sa.g}，${a.n}/${a.d} = ${sa.n}/${sa.d}`;
      const bReduce =
        sb.g === 1
          ? `B = ${b.n}/${b.d} 已经是最简分数`
          : `B：gcd(${b.n}, ${b.d}) = ${sb.g}，${b.n}/${b.d} = ${sb.n}/${sb.d}`;
      $("#fl-reduce").innerHTML = `${aReduce}<br>${bReduce}`;

      const common = lcm(a.d, b.d);
      const an = a.n * (common / a.d);
      const bn = b.n * (common / b.d);
      $("#fl-common").innerHTML =
        `通分：LCM(${a.d}, ${b.d}) = ${common}，` +
        `A = ${a.n}/${a.d} = ${an}/${common}，` +
        `B = ${b.n}/${b.d} = ${bn}/${common}。`;

      const cmp = compare(a.n, a.d, b.n, b.d);
      const relation = cmp === 0 ? "=" : cmp > 0 ? ">" : "<";
      const cross = `交叉相乘：${a.n}×${b.d} = ${a.n * b.d}，${b.n}×${a.d} = ${b.n * a.d}。`;
      $("#fl-compare").textContent =
        `A ${relation} B。${cross}` +
        (cmp === 0 ? "两个分数大小相等。" : "");
    };

    Object.values(inputs).forEach((input) => {
      input.addEventListener("input", update);
      input.addEventListener("change", update);
    });

    const presets = {
      equiv: [12, 16, 3, 4],
      compare: [2, 3, 3, 5],
      improper: [53, 8, 13, 2],
    };

    root.querySelectorAll("[data-preset]").forEach((button) => {
      button.addEventListener("click", () => {
        const preset = presets[button.dataset.preset];
        if (!preset) {
          return;
        }
        [inputs.an.value, inputs.ad.value, inputs.bn.value, inputs.bd.value] =
          preset.map(String);
        update();
      });
    });

    update();
  };

  document.querySelectorAll('[data-viz="fraction-lab"]').forEach(init);
})();
