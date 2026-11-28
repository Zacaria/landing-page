// Three private homepage mockups centred on the SMB offer, plus the About
// page that receives the developer portfolio. Built only when
// HSC_MAQUETTES=1 (preview deployments), never in the production build.
// Prices are provisional until Zacaria validates them.
import {
  escape,
  specimens,
  about,
  projects,
  talk,
  interest,
  document,
} from "./render.mjs";
import { validateSnapshot } from "./schema.mjs";

const MAIL = "z@havesomecode.io";
const mailto = (subject) =>
  `mailto:${MAIL}?subject=${encodeURIComponent(subject)}`;
const euro = (n) =>
  `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0")}\u00a0€`;

export const offers = [
  {
    id: "tri-des-demandes",
    demo: "tri",
    name: "Tri des demandes",
    text: "Chaque matin, vos demandes de devis sont rangées, avec une réponse prête à relire.",
    price: 1500,
    launch: 750,
  },
  {
    id: "point-du-matin",
    demo: "matin",
    name: "Le point du matin",
    text: "Chaque matin, un message court vous dit ce qui attend votre décision.",
    price: 900,
    launch: 450,
  },
  {
    id: "rappel-echeances",
    demo: "echeance",
    name: "Rappel d’échéances",
    text: "TVA, assurances, contrats : la bonne personne est prévenue une semaine avant et la veille.",
    price: 400,
    launch: 200,
  },
  {
    id: "veille-appels-offres",
    demo: "veille",
    name: "Veille d’appels d’offres",
    text: "Chaque lundi, au plus cinq annonces qui vous concernent, avec le lien pour les lire.",
    price: 900,
    launch: 450,
  },
];
const lowest = Math.min(...offers.map((o) => o.price));
const lowestLaunch = Math.min(...offers.map((o) => o.launch));

const conditions = `Diagnostic de 30 minutes gratuit. Suivi optionnel : ${euro(50)} HT par mois. Coûts d’IA éventuels en plus, selon l’usage.`;
const launchDeal =
  "−50 % pour les 3 premières PME. En échange, on mesure ensemble le temps gagné avant et après, et vous acceptez que je cite votre entreprise.";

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
        `<article class="card" data-demo="${o.demo}" id="${o.id}">${demo(o)}<div class="card-body"><span class="mono">0${i + 1}</span><h3>${escape(o.name)}</h3><p>${escape(o.text)}</p>${prices ? `<p class="mq-from">${launch ? `<s>${euro(o.price)}</s> <b>${euro(o.launch)} HT</b>` : `à partir de <b>${euro(o.price)} HT</b>`}</p>` : ""}<a class="mq-more" href="/offres#${o.id}">Ce que je livre →</a></div></article>`,
    )
    .join("")}</div>`;
}
function priceGrid() {
  return `<div class="mq-prices">${offers
    .map(
      (o) =>
        `<article class="mq-price"><h3>${escape(o.name)}</h3><p class="mono">À partir de</p><p class="mq-amount">${euro(o.price)} <small>HT</small></p><p class="mq-launch">Lancement : <b>${euro(o.launch)} HT</b></p><p>${escape(o.text)}</p></article>`,
    )
    .join("")}</div>`;
}
function priceRows() {
  return `<table class="mq-table"><caption class="sr-only">Prix des quatre offres, hors taxes</caption><thead><tr><th scope="col">Offre</th><th scope="col">À partir de</th><th scope="col">3 premières PME</th></tr></thead><tbody>${offers
    .map(
      (o) =>
        `<tr><th scope="row"><a href="/offres#${o.id}">${escape(o.name)}</a><span>${escape(o.text)}</span></th><td>${euro(o.price)}</td><td><b>${euro(o.launch)}</b></td></tr>`,
    )
    .join("")}</tbody></table>`;
}
const tools = `<section class="mq-section mq-tools" id="outils"><p class="mono">Vos outils</p><h2>Avec Gmail et Google Sheets, <em>dans votre propre compte.</em></h2><p>Le tri des demandes et le point du matin tournent dans votre compte Google : vos mails et vos tableurs ne passent pas chez moi. Vous ne changez ni d’outil ni d’habitudes.</p><ul class="mq-chips"><li>Gmail</li><li>Google Sheets</li><li>Google Workspace</li><li>BOAMP</li></ul><p class="mq-note">Vous êtes sur Outlook ou Excel ? Dites-le-moi pendant le diagnostic : je vous réponds franchement sur ce qui est faisable.</p></section>`;
const promises = `<section class="mq-section"><p class="mono">Ce qui ne change pas</p><h2>Vous gardez la main.</h2><div class="mq-grid4">${[
  [
    "Rien ne part sans vous",
    "L’assistant prépare les réponses en brouillon. C’est vous qui relisez et qui envoyez.",
  ],
  [
    "Chez vous",
    "Il tourne dans votre compte, sur vos données. Vous pouvez l’arrêter quand vous voulez.",
  ],
  [
    "Une consigne d’une page",
    "Vous la changez vous-même quand votre activité change. Je vous remets le mode d’emploi.",
  ],
  [
    "Un devis avant tout",
    "Le prix est écrit avant de commencer. Si l’outil ne vaut pas le coup chez vous, je vous le dis.",
  ],
]
  .map(([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`)
  .join("")}</div></section>`;
function contact(subject, title) {
  return `<section class="mq-section mq-contact" id="contact"><div><h2>${title}</h2><p>Écrivez-moi en deux lignes. Je vous réponds moi-même pour fixer 30 minutes, gratuites et sans engagement.</p><p><a href="mailto:${MAIL}">${MAIL}</a></p></div><form class="hero-ask" action="mailto:${MAIL}" method="get" data-hero-ask><input type="hidden" name="subject" value="${escape(subject)}" /><label for="mq-ask">Ce qui me prend le plus de temps, c’est…</label><textarea id="mq-ask" name="body" rows="4"></textarea><button type="submit">Envoyer à Zacaria →</button></form></section>`;
}
function topline(home) {
  const links = [
    ["Offres", "/offres"],
    ["Tarifs", `${home}#tarifs`],
    ["À propos", "/maquettes/a-propos"],
    ["Blog", "/blog"],
    ["Contact", `${home}#contact`],
  ];
  return `<div class="topline"><p class="brand-line"><a href="${home}">HAVESOMECODE</a></p><nav aria-label="Navigation principale">${links.map(([l, h]) => `<a href="${h}">[ ${l.toUpperCase()} ]</a>`).join("")}</nav></div>`;
}

// A — close to linai.fr: outcome hero, price line, founder, pains, demos,
// tools, method, prices, promises, contact.
function variantA() {
  const home = "/maquettes/a";
  const hero = `${topline(home)}<header class="hero mq-hero" id="top"><div class="hero-grid"><div><p class="kicker"><span>Est parisien · et à distance</span><b>PME de 8 à 40 personnes</b></p><h1>Des assistants IA pour les PME&nbsp;: <em>reprenez les heures</em> perdues dans vos mails et vos tableurs.</h1><p class="hero-sub">Je branche un assistant sur les outils que vous avez déjà. Il trie, résume et rappelle. Rien ne part chez un client sans votre accord.</p><p class="mq-priceline">Diagnostic de 30 min gratuit · à partir de ${euro(lowest)} HT · −50 % pour les 3 premières PME · <a href="#tarifs">voir les prix</a></p><p class="mq-cta"><a class="offer-button" href="${mailto("Diagnostic de 30 minutes")}">Réserver mon diagnostic gratuit</a></p></div><div class="mq-founder"><img src="/assets/portrait-responsive/portrait-w_600.jpg" alt="Portrait de Zacaria Chtatar" /><p>Vous parlez directement à Zacaria, qui construit votre assistant et en assure le suivi. Pas d’intermédiaire.</p><a href="/maquettes/a-propos">Qui je suis →</a></div></div></header>`;
  const pains = `<section class="mq-section"><p class="mono">Ce que je fais disparaître</p><h2>Chaque semaine, des heures partent dans des gestes répétés.</h2><div class="mq-grid4 mq-pains">${[
    ["Trier", "des dizaines de mails avant d’avoir commencé la journée."],
    ["Chercher", "dans le tableur ce qui attend encore une réponse."],
    ["Oublier", "une déclaration de TVA ou un contrat à renouveler."],
    ["Éplucher", "les avis de marché pour en trouver un qui vous concerne."],
  ]
    .map(
      ([t, p], i) =>
        `<div><span class="mono">0${i + 1}</span><h3>${t}</h3><p>${p}</p></div>`,
    )
    .join("")}</div></section>`;
  const demos = `<section class="specimens mq-section" id="assistants" aria-label="Assistants en démonstration"><p class="mono">Quatre assistants</p><h2>Le travail répétitif en moins.</h2>${offerCards()}</section>`;
  const method = `<section class="mq-section"><p class="mono">Comment on travaille</p><h2>Simple pour vous, réglé sur votre entreprise.</h2><ol class="mq-steps">${[
    [
      "On en parle",
      "30 minutes, gratuites. Vous me décrivez la tâche qui vous pèse.",
    ],
    [
      "J’essaie",
      "Sur vos vrais mails ou votre vrai tableur, avant de vous engager.",
    ],
    ["Je mets en place", "Dans votre compte, avec une consigne d’une page."],
    ["On mesure", "Le temps passé avant et après. On ajuste si besoin."],
  ]
    .map(([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`)
    .join("")}</ol></section>`;
  const prices = `<section class="mq-section" id="tarifs"><p class="mono">Prix</p><h2>Combien ça coûte&nbsp;? <em>Des prix affichés.</em></h2>${priceGrid()}<div class="mq-banner"><b>Offre de lancement</b><p>${launchDeal}</p></div><p class="mq-note">${conditions}</p></section>`;
  return [
    hero,
    `${pains}${demos}${tools}${method}${prices}${promises}${contact("Une tâche qui me prend du temps", "Décrivez-moi une tâche qui vous pèse.")}${interest}`,
  ];
}

// B — the launch offer first: what you get, what I ask, then the demos.
function variantB() {
  const home = "/maquettes/b";
  const hero = `${topline(home)}<header class="hero mq-hero" id="top"><div class="hero-grid"><div><p class="kicker"><span>Offre de lancement</span><b>3 places</b></p><h1>Trois PME auront leur assistant IA <em>à moitié prix.</em></h1><p class="hero-sub">Pour les dirigeants de PME de 8 à 40 personnes, dans l’est parisien ou à distance. Je branche un assistant sur votre Gmail ou votre Google Sheets. En échange, on mesure ensemble le temps gagné.</p><p class="mq-cta"><a class="offer-button" href="${mailto("Offre de lancement")}">Prendre une des 3 places</a></p><p class="conditions">Diagnostic de 30 minutes gratuit, sans engagement. Prix hors taxes.</p></div><div class="mq-ticket" id="tarifs"><p class="mono">Offre de lancement · −50 %</p><ul>${offers
    .map(
      (o) =>
        `<li><a href="#${o.id}">${escape(o.name)}</a><span><s>${euro(o.price)}</s> <b>${euro(o.launch)}</b></span></li>`,
    )
    .join(
      "",
    )}</ul><p class="mq-note">Prix « à partir de », hors taxes.</p></div></div></header>`;
  const deal = `<section class="mq-section"><p class="mono">Le marché</p><h2>Ce que vous obtenez, <em>ce que je vous demande.</em></h2><div class="mq-deal"><div><h3>Vous obtenez</h3><ul><li>La mise en place à −50 %, de ${euro(lowestLaunch)} à ${euro(750)} HT selon l’assistant.</li><li>Le diagnostic de 30 minutes, gratuit.</li><li>Un assistant qui tourne dans votre propre compte, avec son mode d’emploi.</li></ul></div><div><h3>Je vous demande</h3><ul><li>De mesurer avec moi le temps passé sur la tâche, avant et après.</li><li>D’accepter que je cite votre entreprise et ce temps mesuré.</li></ul></div></div><p class="mq-note">${conditions}</p></section>`;
  const demos = `<section class="specimens mq-section" id="assistants" aria-label="Assistants en démonstration"><p class="mono">Au choix</p><h2>Quatre assistants, une tâche chacun.</h2>${offerCards({ launch: true })}</section>`;
  return [
    hero,
    `${deal}${demos}${tools}${contact("Offre de lancement", "Une des trois places vous intéresse&nbsp;?")}`,
  ];
}

// C — the shortest: one line, the price table, one call to action.
function variantC() {
  const home = "/maquettes/c";
  const hero = `${topline(home)}<header class="hero mq-hero mq-short" id="top"><p class="kicker"><span>Est parisien · PME de 8 à 40 personnes</span><b>Zacaria Chtatar</b></p><h1>Des assistants IA pour votre PME, <em>prix affichés.</em></h1><p class="hero-sub">Sur votre Gmail et votre Google Sheets. Rien ne part chez un client sans votre accord.</p></header>`;
  const table = `<section class="mq-section" id="tarifs">${priceRows()}<div class="mq-banner"><b>Offre de lancement</b><p>${launchDeal}</p></div><p class="mq-note">Prix hors taxes. ${conditions}</p><p class="mq-cta"><a class="offer-button" href="${mailto("Diagnostic de 30 minutes")}">Réserver mon diagnostic gratuit</a> <a href="/offres">Le détail des offres →</a></p></section>`;
  return [hero, table];
}

const variants = { a: variantA, b: variantB, c: variantC };
export function renderMockup(snapshot, id) {
  validateSnapshot(snapshot);
  const [head, content] = variants[id]();
  return document(
    `Maquette ${id.toUpperCase()} · HaveSomeCode`,
    "Des assistants IA pour les PME, prix affichés.",
    `/maquettes/${id}`,
    content,
    snapshot,
    {
      preview: true,
      header: head,
      demos: id !== "c",
      stylesheet: "/assets/maquettes.css",
    },
  );
}
export function renderAboutPage(snapshot) {
  validateSnapshot(snapshot);
  const head = `${topline("/maquettes/a")}<header class="hero mq-hero mq-short" id="top"><p class="kicker"><span>À propos</span><b>Zacaria Chtatar</b></p><h1>Qui construit <em>vos assistants.</em></h1></header>`;
  const notes = snapshot.articles.length
    ? `<section class="updates" id="posts"><h2>Notes</h2><p>Ce que j’apprends en construisant des API, des agents et des équipes.</p><a class="more" href="/blog">Lire les notes →</a></section>`
    : "";
  return document(
    "À propos · Zacaria Chtatar · HaveSomeCode",
    "Zacaria Chtatar, développeur et lead technique, construit les assistants HaveSomeCode.",
    "/maquettes/a-propos",
    `${about(snapshot)}${projects(snapshot)}${talk()}${notes}`,
    snapshot,
    { preview: true, header: head, stylesheet: "/assets/maquettes.css" },
  );
}
