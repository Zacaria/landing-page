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

  const ask = document.querySelector("[data-hero-ask]");
  ask?.addEventListener("submit", (event) => {
    event.preventDefault();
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
