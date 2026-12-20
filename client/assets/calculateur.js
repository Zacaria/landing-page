(() => {
  function compute(hours, rate, weeks) {
    if (
      ![hours, rate, weeks].every(Number.isFinite) ||
      hours <= 0 ||
      rate <= 0 ||
      weeks < 1 ||
      weeks > 52 ||
      !Number.isInteger(weeks)
    )
      return null;
    const weekly = hours * rate;
    const annual = weekly * weeks;
    if (!Number.isFinite(annual) || annual <= 0) return null;
    return {
      annual,
      hoursYear: hours * weeks,
      weeksFor: (price) => price / weekly,
    };
  }
  globalThis.calculateurCompute = compute;
  if (typeof document === "undefined") return;
  const form = document.querySelector(".calc-form");
  if (!form) return;
  const inputs = ["calc-hours", "calc-rate", "calc-weeks"].map((id) =>
    document.getElementById(id),
  );
  const result = document.querySelector(".calc-result");
  const currency = new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  });
  const number = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
  // The site fonts have no narrow no-break space (U+202F) glyph.
  const spaced = (text) => text.replace(/\u202f/g, "\u00a0");
  function update() {
    const values = inputs.map((input) =>
      input.value.trim()
        ? Number(input.value.replace(/\s/g, "").replace(",", "."))
        : NaN,
    );
    const calculation = compute(...values);
    result.replaceChildren();
    const line = document.createElement("p");
    if (!calculation) line.textContent = "Saisissez vos heures et votre taux.";
    else {
      line.append("Cette tâche vous coûte ");
      const amount = document.createElement("b");
      amount.textContent = spaced(currency.format(calculation.annual));
      line.append(amount, " par an.");
      const hours = document.createElement("p");
      hours.textContent = `Soit ${spaced(number.format(calculation.hoursYear))} heures par an.`;
      result.append(line, hours);
    }
    if (!calculation) result.append(line);
    for (const row of document.querySelectorAll(".calc-offer")) {
      const price = Number(row.dataset.price);
      const weeks = calculation?.weeksFor(price);
      row.querySelector(".calc-comparison").textContent = calculation
        ? `soit ${spaced(number.format(weeks))} ${weeks < 2 ? "semaine" : "semaines"} de cette tâche`
        : "";
      row.querySelector(".calc-bar > div").style.width = calculation
        ? `${Math.min(100, (price / calculation.annual) * 100)}%`
        : "0%";
    }
  }
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", update);
})();
