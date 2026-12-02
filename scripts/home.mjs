import {
  escape,
  specimens,
  about,
  projects,
  talk,
  document,
  header,
} from "./render.mjs";
import { validateSnapshot } from "./schema.mjs";
import { offers, euro, conditions } from "./offers.mjs";
const MAIL = "z@havesomecode.io";
const mailto = (subject) =>
  `mailto:${MAIL}?subject=${encodeURIComponent(subject)}`;
const lowestLaunch = Math.min(...offers.map((o) => o.launch));
const highestLaunch = Math.max(...offers.map((o) => o.launch));
// The specimen demos, with the tender-watch card rebuilt for an SMB.
const aoVisual = `<div class="veille-list"><p>Lundi 8 h · 3 retenues</p>${[
  ["Rénovation des menuiseries d’une école", "BOAMP · Vincennes"],
  ["Entretien des espaces verts communaux", "BOAMP · Montreuil"],
  ["Travaux de peinture, lot 4", "BOAMP · Noisy-le-Grand"],
]
  .map(
    ([title, source], i) =>
      `<div class="veille-row"><b>${i + 1}</b><span>${escape(title)}<small>${escape(source)}</small></span><span>lien ↗</span></div>`,
  )
  .join("")}</div>`;
function demo(offer) {
  const base = specimens.find((s) => s.id === offer.demo);
  const visual = offer.demo === "veille" ? aoVisual : base.visual;
  const label =
    offer.demo === "veille"
      ? "Une dizaine d’avis de marché lus, trois retenus, chacun avec sa source et son lien."
      : base.label;
  return `<div class="demo"><div class="bar"><span class="mono live">en direct</span><button type="button" class="mono restart" aria-label="Rejouer la démo : ${escape(offer.name)}">⟲ rejouer</button></div><div class="demo-visual" role="img" aria-label="${escape(label)}">${visual}</div></div>`;
}
function offerCards({ launch = false, prices = true } = {}) {
  return `<div class="cards mq-cards">${offers
    .map(
      (o, i) =>
        `<article class="card" data-demo="${o.demo}" id="${o.id}">${demo(o)}<div class="card-body"><span class="mono">0${i + 1}</span><h3>${escape(o.name)}</h3><p>${escape(o.text)}</p><div class="tags">${o.tags.map((tag) => `<span>${escape(tag)}</span>`).join("")}</div>${prices ? `<p class="mq-from">${launch ? `<s>${euro(o.price)}</s> <b>${euro(o.launch)} HT</b>` : `à partir de <b>${euro(o.price)} HT</b>`}</p>` : ""}<a class="mq-more" href="/offres#${o.id}">Ce que je livre →</a></div></article>`,
    )
    .join("")}</div>`;
}
const tools = `<section class="mq-section mq-tools" id="outils"><p class="mono">Vos outils</p><h2>Avec Gmail et Google Sheets, <em>dans votre propre compte.</em></h2><p>Vos assistants tournent dans votre compte Google : vos mails et vos tableurs ne passent pas chez moi. Vous ne changez ni d’outil ni d’habitudes.</p><ul class="mq-chips"><li>Gmail</li><li>Google Sheets</li><li>Google Agenda</li><li>BOAMP</li></ul><p class="mq-note">Outlook et Excel sur demande : je vous dis au diagnostic ce que ça demande chez vous, avec une installation plus longue.</p></section>`;
function contact(subject, title) {
  return `<section class="mq-section mq-contact" id="contact"><div><h2>${title}</h2><p>Écrivez-moi en deux lignes. Je vous réponds moi-même pour fixer 30 minutes, gratuites et sans engagement.</p><p><a href="mailto:${MAIL}">${MAIL}</a></p></div><form class="hero-ask" action="mailto:${MAIL}" method="get" data-hero-ask><input type="hidden" name="subject" value="${escape(subject)}" /><label for="mq-ask">Ce qui me prend le plus de temps, c’est…</label><textarea id="mq-ask" name="body" rows="4"></textarea><button type="submit">Envoyer à Zacaria →</button></form></section>`;
}
function variantB(snapshot) {
  const hero = `${header(snapshot, false, true)}<header class="hero mq-hero" id="top"><div class="hero-grid"><div><p class="kicker"><span>Offre de lancement</span><b>3 places</b></p><h1>Trois PME auront leur assistant <em>à moitié prix.</em></h1><p class="hero-sub">L’IA là où elle sert, une règle simple partout ailleurs.</p><p class="hero-sub">Pour les dirigeants de PME de 8 à 40 personnes, dans l’est parisien ou à distance. Je branche un assistant sur les outils que vous avez déjà : Gmail et Google Sheets ; Outlook et Excel sur demande. En échange du prix de lancement, on mesure ensemble le temps gagné.</p><p class="mq-cta"><a class="offer-button" href="${mailto("Offre de lancement")}">Prendre une des 3 places</a></p><p class="conditions">Diagnostic de 30 minutes gratuit, sans engagement. Prix hors taxes.</p></div><div class="mq-ticket" id="tarifs"><p class="mono">Offre de lancement · −50 %</p><ul>${offers
    .map(
      (o) =>
        `<li><a href="#${o.id}">${escape(o.name)}</a><span><s>${euro(o.price)}</s> <b>${euro(o.launch)}</b></span></li>`,
    )
    .join(
      "",
    )}</ul><p class="mq-note">Prix « à partir de », hors taxes.</p></div></div></header>`;
  const deal = `<section class="mq-section"><p class="mono">Le marché</p><h2>Ce que vous obtenez, <em>ce que je vous demande.</em></h2><div class="mq-deal"><div><h3>Vous obtenez</h3><ul><li>La mise en place à −50 %, de ${euro(lowestLaunch)} à ${euro(highestLaunch)} HT selon l’assistant.</li><li>Le diagnostic de 30 minutes, gratuit.</li><li>Un assistant qui tourne dans votre propre compte, avec son mode d’emploi.</li></ul></div><div><h3>Je vous demande</h3><ul><li>De mesurer avec moi le temps passé sur la tâche, avant et après.</li><li>D’accepter que je cite votre entreprise et ce temps mesuré.</li></ul></div></div><p class="mq-note">${conditions}</p></section>`;
  const demos = `<section class="specimens mq-section" id="assistants" aria-label="Assistants en démonstration"><p class="mono">Au choix</p><h2>Un assistant par tâche.</h2>${offerCards({ launch: true })}</section>`;
  return [
    hero,
    `${deal}${demos}${tools}${contact("Offre de lancement", "Une des trois places vous intéresse&nbsp;?")}`,
  ];
}

export function renderHome(snapshot, options = {}) {
  validateSnapshot(snapshot);
  const [head, content] = variantB(snapshot);
  return document(
    "HaveSomeCode · Des assistants pour PME, prix affichés",
    "Trois PME auront leur assistant à moitié prix : tri des demandes avec l’IA, point du matin, rappel d’échéances, veille d’appels d’offres et agent devis. Gmail et Google Sheets ; Outlook et Excel sur demande.",
    "/",
    content,
    snapshot,
    { ...options, header: head, stylesheet: "/assets/home.css" },
  );
}
export function renderAboutPage(snapshot) {
  validateSnapshot(snapshot);
  const head = `${header(snapshot, false, true)}<header class="hero mq-hero mq-short" id="top"><p class="kicker"><span>À propos</span><b>Zacaria Chtatar</b></p><h1>Qui construit <em>vos assistants.</em></h1></header>`;
  const notes = snapshot.articles.length
    ? `<section class="updates" id="posts"><h2>Notes</h2><p>Ce que j’apprends en construisant des API, des agents et des équipes.</p><a class="more" href="/blog">Lire les notes →</a></section>`
    : "";
  return document(
    "À propos · Zacaria Chtatar · HaveSomeCode",
    "Zacaria Chtatar, développeur et lead technique, construit les assistants HaveSomeCode.",
    "/a-propos",
    `${about(snapshot)}${projects(snapshot)}${talk()}${notes}`,
    snapshot,
    { header: head, stylesheet: "/assets/home.css" },
  );
}
