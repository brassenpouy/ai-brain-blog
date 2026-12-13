(() => {
  "use strict";

  const template = `
    <div class="fiv-app">
      <div class="fiv-cards" id="fiv-cards"></div>
      <p class="fiv-readout" id="fiv-readout" aria-live="polite"></p>
      <div class="fiv-controls">
        <button type="button" id="fiv-random">换一组整数</button>
      </div>
    </div>
  `;

  const init = (root) => {
    if (root.dataset.ready === "1") {
      return;
    }
    root.dataset.ready = "1";
    root.innerHTML = template;

    const cards = root.querySelector("#fiv-cards");
    const readout = root.querySelector("#fiv-readout");

    const render = (numbers) => {
      cards.innerHTML = "";
      numbers.forEach((n) => {
        const card = document.createElement("div");
        card.className = `fiv-card fiv-r${((n % 3) + 3) % 3}`;
        card.innerHTML = `<strong>${n}</strong><span>mod 3 = ${((n % 3) + 3) % 3}</span>`;
        cards.appendChild(card);
      });
    };

    const findTriple = (numbers) => {
      const classes = [[], [], []];
      numbers.forEach((n, i) => classes[((n % 3) + 3) % 3].push(i));
      for (let r = 0; r < 3; r += 1) {
        if (classes[r].length >= 3) {
          return classes[r].slice(0, 3);
        }
      }
      return [classes[0][0], classes[1][0], classes[2][0]];
    };

    const update = (numbers) => {
      render(numbers);
      const triple = findTriple(numbers);
      const allCards = [...cards.children];
      allCards.forEach((card) => card.classList.remove("fiv-hit"));
      triple.forEach((i) => allCards[i].classList.add("fiv-hit"));
      const sum = triple.reduce((acc, i) => acc + numbers[i], 0);
      readout.textContent =
        `选中第 ${triple.map((i) => i + 1).join("、")} 个数：` +
        `${triple.map((i) => numbers[i]).join(" + ")} = ${sum}，` +
        `能被 3 整除。`;
    };

    const randomize = () => {
      const numbers = [];
      while (numbers.length < 5) {
        const n = Math.floor(Math.random() * 41) - 20;
        if (!numbers.includes(n)) numbers.push(n);
      }
      update(numbers);
    };

    root.querySelector("#fiv-random").addEventListener("click", randomize);
    randomize();
  };

  document.querySelectorAll('[data-viz="five-integers-mod3"]').forEach(init);
})();
