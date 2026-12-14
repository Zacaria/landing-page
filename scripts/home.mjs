import { escape, specimens, about, talk, document, header } from "./render.mjs";
import { validateSnapshot } from "./schema.mjs";
import { offers, euro, conditions, launchDeal } from "./offers.mjs";
const MAIL = "z@havesomecode.io";
const mailto = (subject) =>
  `mailto:${MAIL}?subject=${encodeURIComponent(subject)}`;
const lowest = Math.min(...offers.map((o) => o.price));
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
function offerCards() {
  return `<div class="cards mq-cards">${offers
    .map(
      (o, i) =>
        `<article class="card" data-demo="${o.demo}" id="${o.id}">${demo(o)}<div class="card-body"><span class="mono">0${i + 1}</span><h3>${escape(o.name)}</h3><p>${escape(o.text)}</p><div class="tags">${o.tags.map((tag) => `<span>${escape(tag)}</span>`).join("")}</div><p class="mq-from">à partir de <b>${euro(o.price)} HT</b></p><a class="mq-more" href="/offres#${o.id}">Ce que je livre →</a></div></article>`,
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
const tools = `<section class="mq-section mq-tools" id="outils"><p class="mono">Vos outils</p><h2>Avec Gmail et Google Sheets, <em>dans votre propre compte.</em></h2><p>Vos assistants tournent dans votre compte Google : vos mails et vos tableurs ne passent pas chez moi. Vous ne changez ni d’outil ni d’habitudes.</p><ul class="mq-chips"><li>Gmail</li><li>Google Sheets</li><li>Google Agenda</li><li>Google Drive</li><li>BOAMP</li></ul><p class="mq-note">Outlook et Excel sur demande : je vous dis au diagnostic ce que ça demande chez vous, avec une installation plus longue.</p></section>`;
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
function variantA(snapshot) {
  const hero = `${header(snapshot, false, true)}<header class="hero mq-hero" id="top"><div class="hero-grid"><div><p class="kicker"><span>Est parisien · et à distance</span><b>Entrepreneurs et indépendants</b></p><h1>Des assistants pour les entrepreneurs&nbsp;: <em>reprenez les heures</em> perdues dans vos mails et vos tableurs.</h1><p class="hero-sub">Je branche un assistant sur les outils que vous avez déjà. Il trie, résume et rappelle. Rien ne part chez un client sans votre accord.</p><p class="mq-priceline">Diagnostic de 30 min gratuit · à partir de ${euro(lowest)} HT · −50 % pour les 3 premiers entrepreneurs · <a href="#tarifs">voir les prix</a></p><p class="mq-cta"><a class="offer-button" href="${mailto("Diagnostic de 30 minutes")}">Réserver mon diagnostic gratuit</a></p></div><div class="mq-founder"><img src="/assets/portrait-responsive/portrait-w_600.jpg" alt="Portrait de Zacaria Chtatar" /><p>Vous parlez directement à Zacaria, qui construit votre assistant et en assure le suivi. Pas d’intermédiaire.</p><a href="/a-propos">Qui je suis →</a></div></div></header>`;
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
  const demos = `<section class="specimens mq-section" id="assistants" aria-label="Assistants en démonstration"><p class="mono">Un assistant par tâche</p><h2>Le travail répétitif en moins.</h2>${offerCards()}</section>`;
  const method = `<section class="mq-section"><p class="mono">Comment on travaille</p><h2>Simple pour vous, réglé sur votre activité.</h2><ol class="mq-steps">${[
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
  const prices = `<section class="mq-section" id="tarifs"><p class="mono">Prix</p><h2>Combien ça coûte&nbsp;? <em>Des prix affichés.</em></h2>${priceGrid()}<p class="mq-note"><a href="/calculateur">Calculez ce que vous coûte une tâche répétitive →</a></p><div class="mq-banner"><b>Offre de lancement</b><p>${launchDeal}</p></div><p class="mq-note">${conditions}</p></section>`;
  return [
    hero,
    `${pains}${demos}${tools}${method}${prices}${promises}${contact("Une tâche qui me prend du temps", "Décrivez-moi une tâche qui vous pèse.")}`,
  ];
}

export function renderHome(snapshot, options = {}) {
  validateSnapshot(snapshot);
  const [head, content] = variantA(snapshot);
  return document(
    "HaveSomeCode · Des assistants pour entrepreneurs, prix affichés",
    "Des assistants pour les entrepreneurs : tri des demandes, devis, relances, rappels, veille et pièces pour le comptable, dans Gmail et Google Sheets. Diagnostic gratuit, prix affichés.",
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
    `${about(snapshot)}<section class="mq-section"><h2>Projets</h2><p>Des produits, des guides et des jeux que je construis.</p><a class="more" href="/projets">Voir les projets →</a></section>${talk()}${notes}`,
    snapshot,
    { header: head, stylesheet: "/assets/home.css" },
  );
}
