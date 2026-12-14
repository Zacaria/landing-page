(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const cards = document.querySelectorAll("[data-demo]");
  const states = new WeakMap();
  const animate = window.Motion.animate;
  function stop(card) {
    const state = states.get(card);
    if (!state) return;
    state.timers.forEach(clearTimeout);
    state.animations.forEach((animation) => animation.cancel());
    card.querySelector(".demo-visual").innerHTML = state.html;
    states.delete(card);
  }
  function schedule(state, fn, delay) {
    state.timers.push(setTimeout(fn, delay));
  }
  // Envelopes fall into the bins one by one; each bin counts what it got.
  function sortInto(card, state, messages, step) {
    const bins = card.querySelectorAll(".bin b");
    bins.forEach((bin) => (bin.textContent = "0"));
    const visual = card.querySelector(".demo-visual");
    messages.forEach(([label, index], i) => {
      schedule(
        state,
        () => {
          const envelope = document.createElement("span");
          envelope.className = "envelope";
          envelope.textContent = label;
          visual.append(envelope);
          const offset =
            bins[index].getBoundingClientRect().left +
            bins[index].getBoundingClientRect().width / 2 -
            visual.getBoundingClientRect().left -
            visual.clientWidth / 2;
          state.animations.push(
            animate(
              envelope,
              { x: [0, 0, offset], y: [-20, 10, 110], opacity: [0, 1, 0] },
              { duration: 1.1 },
            ),
          );
          schedule(
            state,
            () => {
              envelope.remove();
              bins[index].textContent = String(
                Number(bins[index].textContent) + 1,
              );
            },
            1100,
          );
        },
        i * step,
      );
    });
    return messages.length * step + 1100;
  }
  function tri(card, state) {
    sortInto(
      card,
      state,
      [
        ["Devis · Lefort", 0],
        ["Devis incomplet", 1],
        ["Facture F002", 2],
        ["Commande · Durand", 0],
        ["Délai ?", 1],
        ["Devis · Moulin", 0],
      ],
      800,
    );
  }
  // Attachments are filed by month, then the missing one is flagged.
  function pieces(card, state) {
    const note = card.querySelector(".pieces-note");
    note.style.opacity = "0";
    const files = ["Carburant", "Téléphone", "Bois"];
    const messages = [0, 1, 2].flatMap((month) =>
      files
        .filter((file) => month < 2 || file !== "Téléphone")
        .map((file) => [`${file}.pdf`, month]),
    );
    const done = sortInto(card, state, messages, 450);
    schedule(
      state,
      () =>
        state.animations.push(
          animate(note, { opacity: [0, 1], y: [-6, 0] }, { duration: 0.4 }),
        ),
      done,
    );
  }
  function matin(card, state) {
    const subject = card.querySelector(".subject");
    const text = subject.textContent;
    const lines = [...card.querySelectorAll(".mail-reveal")];
    lines.forEach((line) => {
      line.hidden = true;
    });
    subject.textContent = "";
    const caret = document.createElement("span");
    caret.className = "caret";
    caret.setAttribute("aria-hidden", "true");
    subject.append(caret);
    for (let i = 1; i <= text.length; i++) {
      schedule(
        state,
        () => {
          subject.textContent = text.slice(0, i);
          if (i < text.length) subject.append(caret);
        },
        i * 22,
      );
    }
    lines.forEach((line, i) => {
      schedule(
        state,
        () => {
          line.hidden = false;
          state.animations.push(
            animate(line, { opacity: [0, 1], y: [6, 0] }, { duration: 0.4 }),
          );
        },
        text.length * 22 + 150 + i * 240,
      );
    });
  }
  function echeance(card, state) {
    const cursor = card.querySelector(".cur");
    const toast = card.querySelector(".toast");
    const show = (text) => {
      toast.innerHTML = `<b>Rappel</b> · TVA à déclarer ${text} → Marc`;
      state.animations.push(
        animate(toast, { opacity: [0, 1], y: [12, 0] }, { duration: 0.35 }),
      );
    };
    toast.style.opacity = "0";
    state.animations.push(
      animate(
        cursor,
        { left: ["0%", "78%"] },
        { duration: 5.2, ease: "linear" },
      ),
    );
    schedule(state, () => show("dans 7 jours"), 1000);
    schedule(
      state,
      () =>
        state.animations.push(
          animate(toast, { opacity: [1, 0], y: [0, 12] }, { duration: 0.35 }),
        ),
      3000,
    );
    schedule(state, () => show("demain"), 4600);
  }
  function veille(card, state) {
    const list = card.querySelector(".veille-list");
    const final = list.innerHTML;
    list.innerHTML =
      "<p>Lundi 8 h · lecture</p>" +
      Array.from({ length: 10 }, () => '<div class="candidate"></div>').join(
        "",
      );
    list.querySelectorAll(".candidate").forEach((row, i) => {
      state.animations.push(
        animate(
          row,
          { opacity: [0, 1, i < 4 ? 1 : 0.15] },
          { duration: 1.2, delay: i * 0.09 },
        ),
      );
    });
    schedule(
      state,
      () => {
        list.innerHTML = final;
        list
          .querySelectorAll(".veille-row")
          .forEach((row, i) =>
            state.animations.push(
              animate(
                row,
                { opacity: [0, 1], y: [8, 0] },
                { duration: 0.4, delay: i * 0.18 },
              ),
            ),
          );
      },
      2100,
    );
  }
  // The quote and chase-up drafts type their subject then reveal their lines, like the morning mail.
  const registry = {
    tri,
    matin,
    echeance,
    veille,
    devis: matin,
    relance: matin,
    pieces,
  };
  function start(card) {
    stop(card);
    if (reduced.matches || document.hidden) return;
    const state = {
      html: card.querySelector(".demo-visual").innerHTML,
      timers: [],
      animations: [],
    };
    states.set(card, state);
    registry[card.dataset.demo](card, state);
    schedule(state, () => start(card), 8000);
  }
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        target.dataset.visible = String(isIntersecting);
        if (isIntersecting) start(target);
        else stop(target);
      }),
    { threshold: 0.1 },
  );
  cards.forEach((card) => {
    observer.observe(card);
    card.querySelector(".restart").addEventListener("click", () => start(card));
  });
  function refresh() {
    cards.forEach((card) =>
      card.dataset.visible === "true" ? start(card) : stop(card),
    );
  }
  reduced.addEventListener("change", refresh);
  document.addEventListener("visibilitychange", refresh);
})();
