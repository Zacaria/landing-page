// /sites-vitrines: plays the process (idea → 3 prototypes → mix → online) in a loop.
// Without JavaScript, the schema shows its final state. Slow, flash-free motion also plays under
// reduced motion: the owner's Mac has it on and reads a frozen page as removed animations.
(() => {
  const process = document.querySelector("[data-sv-process]");
  const reveals = document.querySelectorAll("[data-sv-reveal]");
  if (!process && !reveals.length) return;
  const script = document.createElement("script");
  script.src = "/assets/vendor/motion.js";
  script.onload = () => window.Motion && start(window.Motion);
  document.head.append(script);

  function start({ animate, stagger }) {
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    let visible = false;
    let wake = null;
    const shown = () =>
      visible && !document.hidden
        ? Promise.resolve()
        : new Promise((resolve) => (wake = resolve));
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (target === process) {
            visible = isIntersecting;
            if (visible && wake) wake();
            return;
          }
          if (!isIntersecting) return;
          observer.unobserve(target);
          [...target.children].forEach((child, index) =>
            animate(
              child,
              { opacity: [0, 1], transform: ["translateY(14px)", "none"] },
              { duration: 0.6, delay: index * 0.18 },
            ),
          );
        }),
      { threshold: 0.2 },
    );
    reveals.forEach((element) => {
      [...element.children].forEach((child) => (child.style.opacity = "0"));
      observer.observe(element);
    });
    document.addEventListener("visibilitychange", () => {
      if (visible && !document.hidden && wake) wake();
    });
    if (!process) return;
    observer.observe(process);

    const steps = document.querySelectorAll(".sv-steps li");
    const stage = (n) => process.querySelector(`.sv-stage[data-step="${n}"]`);
    const parts = [1, 2, 3, 4].map((n) => [
      ...stage(n).querySelectorAll(":scope > div, :scope > span"),
    ]);
    const noteLines = process.querySelectorAll(".sv-note i");
    const protos = process.querySelectorAll(".sv-protos .sv-proto");
    const mix = process.querySelector(".sv-mix");
    const mixPieces = mix.querySelectorAll(".sv-head, .sv-img, .sv-btn");
    const url = process.querySelector(".sv-url");
    const status = process.querySelector(".sv-status");
    const arrows = process.querySelectorAll(".sv-arrow");
    const active = (n) =>
      steps.forEach((li) =>
        li.classList.toggle("is-active", Number(li.dataset.step) === n),
      );
    const hide = (elements) =>
      elements.forEach((element) => (element.style.opacity = "0"));

    async function loop() {
      for (;;) {
        await shown();
        hide([...parts.flat(), ...arrows, ...protos, ...mixPieces, status]);
        noteLines.forEach((line) => (line.style.transform = "scaleX(0)"));
        // 1. The idea: a note writes itself.
        active(1);
        animate(parts[0], { opacity: [0, 1] }, { duration: 0.5 });
        await animate(
          noteLines,
          { transform: ["scaleX(0)", "scaleX(1)"] },
          { duration: 0.7, delay: stagger(0.35, { startDelay: 0.3 }) },
        );
        await wait(500);
        // 2. Three different directions deal out of the idea.
        active(2);
        animate(arrows[0], { opacity: [0, 1] }, { duration: 0.4 });
        animate(parts[1], { opacity: [0, 1] }, { duration: 0.3 });
        await animate(
          protos,
          {
            opacity: [0, 1],
            transform: ["translateX(-40px) rotate(-6deg)", "none"],
          },
          { duration: 0.8, delay: stagger(0.3, { startDelay: 0.2 }) },
        );
        await wait(900);
        // 3. One piece from each prototype lands in the mix.
        active(3);
        animate(arrows[1], { opacity: [0, 1] }, { duration: 0.4 });
        await animate(parts[2], { opacity: [0, 1] }, { duration: 0.4 });
        await animate(
          mixPieces,
          { opacity: [0, 1], transform: ["translateX(-60px)", "none"] },
          { duration: 0.8, delay: stagger(0.45) },
        );
        await wait(600);
        // 4. The next day, the address answers.
        animate(arrows[2], { opacity: [0, 1] }, { duration: 0.4 });
        await animate(parts[3], { opacity: [0, 1] }, { duration: 0.4 });
        await animate(
          url,
          { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] },
          { duration: 1.1, ease: "linear" },
        );
        await animate(status, { opacity: [0, 1] }, { duration: 0.6 });
        await wait(3200);
        // The scene empties and starts again, without a cut.
        await animate(
          [...parts.flat(), ...arrows],
          { opacity: 0 },
          { duration: 0.8 },
        );
        active(0);
        await wait(500);
      }
    }
    loop();
  }
})();
