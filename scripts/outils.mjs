import { readFileSync } from "node:fs";
import { document, escape, header } from "./render.mjs";
import { offers, euro } from "./offers.mjs";
import { validateSnapshot } from "./schema.mjs";

export const models = JSON.parse(
  readFileSync(new URL("../content/modeles.json", import.meta.url), "utf8"),
);
const ORIGIN = "https://www.havesomecode.io";
// The prompts live in content/modeles-prompt.md: each "## Prompt" section gives a button label and one fenced block.
export function parsePrompts(markdown) {
  const prompts = [
    ...markdown.matchAll(
      /^## Prompt[^\n]*\n+Libellé du bouton : « (.+?) »\n+```\n([\s\S]*?)\n```/gm,
    ),
  ].map(([, label, text]) => ({ label, text }));
  if (prompts.length !== 2)
    throw new Error("content/modeles-prompt.md must hold two prompts");
  return { one: prompts[0], all: prompts[1] };
}
export const prompts = parsePrompts(
  readFileSync(
    new URL("../content/modeles-prompt.md", import.meta.url),
    "utf8",
  ),
);
export function promptFor(model) {
  return prompts.one.text
    .replace("[NOM DU MODÈLE]", model.title)
    .replace("[URL DU FICHIER]", `${ORIGIN}/assets/modeles/${model.file}`);
}
function copyBlock(id, label, text) {
  return `<div class="modele-prompt"><button type="button" class="copy-prompt" data-copy="${id}">${escape(label)}</button><details><summary>Voir le prompt</summary><pre id="${id}">${escape(text)}</pre></details></div>`;
}
const mail =
  '<a class="offer-button" href="mailto:z@havesomecode.io?subject=Diagnostic%20de%2030%20minutes">Parlons-en 30 minutes</a>';
const calcLink =
  '<a href="/calculateur">Calculez ce que vous coûte une tâche répétitive →</a>';
function head(snapshot, label, badge, title, intro) {
  return `${header(snapshot, false, true)}<header class="hero mq-hero mq-short" id="top"><p class="kicker"><span>${label}</span><b>${badge}</b></p><h1>${title}</h1><p>${intro}</p></header>`;
}
export function renderCalculatorPage(snapshot) {
  validateSnapshot(snapshot);
  const content = `<section class="mq-section"><!-- [html-validate-disable wcag/h32] --><form class="calc-form" novalidate><div><label for="calc-hours">Heures par semaine sur cette tâche</label><input id="calc-hours" type="text" inputmode="decimal" autocomplete="off" /></div><div><label for="calc-rate">Votre taux horaire (€)</label><input id="calc-rate" type="text" inputmode="decimal" autocomplete="off" /></div><div><label for="calc-weeks">Semaines travaillées par an</label><input id="calc-weeks" type="number" value="47" min="1" max="52" step="1" /><small>52 semaines moins 5 de congés. Changez-le si besoin.</small></div></form><div class="calc-result" aria-live="polite"><p>Saisissez vos heures et votre taux.</p></div><noscript><p class="mq-note">Le calcul : heures par semaine × taux horaire × semaines par an.</p></noscript></section><section class="mq-section"><h2>Face aux prix affichés</h2><div class="calc-offers">${offers.map((offer) => `<article class="calc-offer" data-price="${offer.price}"><a href="/offres#${escape(offer.id)}">${escape(offer.name)}</a><span>à partir de ${euro(offer.price)} HT</span><span>lancement ${euro(offer.launch)} HT</span><span class="calc-comparison"></span><div class="calc-bar" aria-hidden="true"><div></div></div></article>`).join("")}</div><p class="mq-note">Le prix d’une offre ne dit pas combien de temps elle vous fera gagner. On le mesure ensemble, avant et après.</p>${mail}<p><a href="/modeles">Trois tableurs gratuits pour vos prix, vos devis et vos échéances →</a></p></section>`;
  return document(
    "Calculateur : ce que vous coûte une tâche · HaveSomeCode",
    "Vos heures par semaine et votre taux horaire donnent le coût d’une tâche répétitive sur un an, à côté du prix des offres.",
    "/calculateur",
    content,
    snapshot,
    {
      header: head(
        snapshot,
        "Calculateur",
        "Gratuit",
        "Ce que vous coûte <em>une tâche répétitive.</em>",
        "Trois chiffres, les vôtres. Le calcul se fait dans votre navigateur : rien n’est envoyé.",
      ),
      stylesheet: "/assets/home.css",
      script: "/assets/calculateur.js",
    },
  );
}
export function renderTemplatesPage(snapshot, sizes) {
  validateSnapshot(snapshot);
  const content = `<section class="mq-section"><div class="modeles-grid">${models.map((model) => `<article class="modele"><h2>${escape(model.title)}</h2><p>${escape(model.text)}</p><div class="modele-columns">${model.columns.map((column) => `<span>${escape(column.name)}${column.calc ? ' <small title="calculé">ƒ</small>' : ""}</span>`).join("")}</div><a class="offer-button" href="/assets/modeles/${escape(model.file)}" download data-track="modele:${escape(model.id)}">Télécharger (.xlsx · ${Math.ceil(sizes[model.file] / 1024)} Ko)</a>${copyBlock(`prompt-${escape(model.id)}`, prompts.one.label, promptFor(model))}</article>`).join("")}</div><p class="mq-note">Dans Google Sheets : Fichier › Importer, puis choisissez le fichier.</p><div class="modeles-all"><h2>Les trois d’un coup, avec votre agent</h2><p>Collez ce texte dans ChatGPT, Claude, Gemini ou Copilot : il vous guide pour importer les tableurs et les remplir avec vos données. Vérifiez le résultat.</p>${copyBlock("prompt-tous", prompts.all.label, prompts.all.text)}</div><p>${calcLink}</p><p>Un tableur vous prend encore du temps ?</p>${mail}</section>`;
  return document(
    "Modèles de tableurs gratuits · HaveSomeCode",
    "Trois tableurs gratuits pour Excel et Google Sheets : grille de prix, suivi des devis, échéances. Formules prêtes, sans inscription.",
    "/modeles",
    content,
    snapshot,
    {
      header: head(
        snapshot,
        "Modèles",
        "Gratuits",
        "Trois tableurs <em>gratuits.</em>",
        "Pour Excel et Google Sheets. Les formules sont prêtes : remplacez les lignes d’exemple par les vôtres. Sans inscription.",
      ),
      stylesheet: "/assets/home.css",
      script: "/assets/modeles.js",
    },
  );
}
