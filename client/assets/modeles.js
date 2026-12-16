(() => {
  // Copy buttons on /modeles: each copies the prompt held in the <pre> it names.
  function selectText(node) {
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
  async function copy(text, node) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      node.closest("details").open = true;
      selectText(node);
      return document.execCommand("copy");
    }
  }
  for (const button of document.querySelectorAll("[data-copy]")) {
    const label = button.textContent;
    let timer;
    button.addEventListener("click", async () => {
      const node = document.getElementById(button.dataset.copy);
      const copied = await copy(node.textContent, node);
      button.textContent = copied ? "Copié" : "Sélectionné : faites Ctrl+C";
      clearTimeout(timer);
      timer = setTimeout(() => (button.textContent = label), 2000);
    });
  }
})();
