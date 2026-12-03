(() => {
  const themeButtons = [...document.querySelectorAll(".theme-choice")];
  const device = matchMedia("(prefers-color-scheme: dark)");
  function applyTheme() {
    const mode = window.hscThemeMode || "system";
    document.documentElement.dataset.theme =
      mode === "system" ? (device.matches ? "dark" : "light") : mode;
    themeButtons.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.mode === mode)),
    );
  }
  themeButtons.forEach((button) =>
    button.addEventListener("click", () => {
      window.hscThemeMode = button.dataset.mode;
      try {
        localStorage.setItem("hsc-theme", window.hscThemeMode);
      } catch {
        /* Optional persistence. */
      }
      applyTheme();
    }),
  );
  device.addEventListener("change", applyTheme);
  applyTheme();

  // Click counts: page + link only, no cookie, nothing about the visitor (/confidentialite).
  const counted = /^(www\.)?havesomecode\.io$/.test(location.hostname);
  function countClick(target) {
    if (!counted || !target || !navigator.sendBeacon) return;
    try {
      navigator.sendBeacon(
        "https://interest.havesomecode.io/click",
        new URLSearchParams({
          path: location.pathname.slice(0, 200),
          target: target.slice(0, 300),
        }),
      );
    } catch {
      /* Counting must never break navigation. */
    }
  }
  function linkTarget(link) {
    if (link.dataset.track) return link.dataset.track;
    const href = link.getAttribute("href");
    if (/^(mailto|tel):/.test(href)) return href.split("?")[0];
    const url = new URL(link.href, location.href);
    if (url.origin === location.origin) return url.pathname + url.hash;
    return url.host + url.pathname.replace(/\/$/, "");
  }
  document.addEventListener(
    "click",
    (event) => {
      const link = event.target.closest?.("a[href]");
      if (link) countClick(linkTarget(link));
    },
    true,
  );

  const ask = document.querySelector("[data-hero-ask]");
  ask?.addEventListener("submit", (event) => {
    event.preventDefault();
    countClick("question du haut de page");
    const text = ask.elements.body.value.trim();
    const subject = ask.elements.subject?.value;
    const params = [];
    if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
    if (text) params.push(`body=${encodeURIComponent(text)}`);
    window.location.href =
      "mailto:z@havesomecode.io" +
      (params.length ? `?${params.join("&")}` : "");
  });
})();
