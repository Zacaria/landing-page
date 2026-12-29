import { document, header } from "./render.mjs";
import { validateSnapshot } from "./schema.mjs";

// Text: docs/sites-vitrines-copy.md. Prospect page sent as a link: in the sitemap, not in the navigation.
export const sitesVitrines = {
  path: "/sites-vitrines",
  price: 290,
  launch: 190,
  launchCount: 10,
  monthly: 9,
  feature: 49,
};
const mail =
  "mailto:z@havesomecode.io?subject=Un%20site%20pour%20mon%20activit%C3%A9";
const proto = (name, cls) =>
  `<div class="sv-proto ${cls}"><b>${name}</b><i class="sv-head"></i><i class="sv-img"></i><i class="sv-line"></i><i class="sv-line sv-short"></i><i class="sv-btn"></i></div>`;
// Three directions, then the final site built from one piece of each.
const processVisual = `<div class="sv-process" role="img" aria-label="Ton idée devient trois prototypes ; on prend un morceau de chacun, et le site est en ligne le lendemain." data-sv-process><div class="sv-stage" data-step="1"><span class="sv-label">Ton idée</span><div class="sv-note"><i></i><i></i><i class="sv-short"></i></div></div><span class="sv-arrow" aria-hidden="true">→</span><div class="sv-stage" data-step="2"><span class="sv-label">3 prototypes</span><div class="sv-protos">${proto("A", "sv-a")}${proto("B", "sv-b")}${proto("C", "sv-c")}</div></div><span class="sv-arrow" aria-hidden="true">→</span><div class="sv-stage" data-step="3"><span class="sv-label">Le mix</span><div class="sv-proto sv-mix"><b>A + B + C</b><i class="sv-head"></i><i class="sv-img"></i><i class="sv-line"></i><i class="sv-line sv-short"></i><i class="sv-btn"></i></div></div><span class="sv-arrow" aria-hidden="true">→</span><div class="sv-stage" data-step="4"><span class="sv-label">Le lendemain</span><div class="sv-live"><span class="sv-url">ton-activite.fr</span><span class="sv-status"><i></i>en ligne</span></div></div></div>`;
const adminVisual = `<div class="sv-panel" aria-hidden="true"><b>Ton espace</b><span>Titre</span><i></i><span>Horaires</span><i class="sv-short"></i><span class="sv-save">Enregistrer</span></div>`;
const summaryVisual = `<div class="sv-panel sv-summary" aria-hidden="true"><b>Lundi · ton site cette semaine</b><span>Visites</span><i class="sv-bar"></i><span>Messages reçus</span><i class="sv-bar sv-short"></i><span>Appels</span><i class="sv-bar sv-shorter"></i></div>`;

export function renderSitesVitrinesPage(snapshot) {
  validateSnapshot(snapshot);
  const { price, launch, launchCount, monthly, feature } = sitesVitrines;
  const projets = (label) =>
    `<a class="sv-projets" href="/projets">${label}</a>`;
  const hero = `${header(snapshot, false, true)}<header class="hero mq-hero mq-short sv-hero" id="top"><p class="kicker"><span>Référencement pour les IA</span><b>${price}&nbsp;€</b></p><h1>Pour que ChatGPT et Claude puissent te <em>trouver.</em></h1><p class="hero-sub">Aujourd’hui, une partie des gens demandent à ChatGPT ou à Claude qui appeler. Je te fais un site que ces outils peuvent lire et citer, pour un prix dérisoire.</p><div class="mq-cta"><a class="offer-button" href="${mail}">Me demander mon site</a>${projets("Ce que j’ai déjà construit →")}</div><p class="mq-priceline">${price}&nbsp;€ une fois · ${launch}&nbsp;€ pour les ${launchCount} premiers · ${monthly}&nbsp;€ par mois ensuite</p></header>`;
  const content = `<section class="mq-section sv-section" id="ia"><h2>Le site, c’est le <em>moyen</em></h2><p>Avant, on tapait « plombier » dans Google. Maintenant une partie des gens posent la question à ChatGPT ou à Claude, et l’IA répond avec ce qu’elle trouve sur le web.</p><p>Ton site, c’est le moyen de lui donner des infos claires : ce que tu fais, où, et comment te joindre. La réponse, c’est elle qui la choisit, donc personne peut te promettre que tu seras dedans.</p></section><section class="mq-section sv-section" id="trois-temps"><h2>Trois temps</h2>${processVisual}<ol class="sv-steps"><li data-step="1"><h3>Tu me donnes ton idée.</h3><p>Ton activité, ce que tu fais, ce que tu veux qu’on sache de toi. Quelques lignes suffisent.</p></li><li data-step="2"><h3>Je te montre 3 prototypes.</h3><p>Trois directions différentes, pour que tu voies avant de choisir.</p></li><li data-step="3"><h3>On choisit, on mixe, et c’est en ligne le lendemain.</h3><p>Tu prends ce que tu préfères dans chacun.</p></li></ol></section><section class="mq-section sv-section" id="apres"><h2>Ensuite, c’est toi qui <em>décides</em></h2><div class="sv-choice" data-sv-reveal><div><p class="sv-choice-text">Tu prends la main : tu as ton propre espace d’administration.</p>${adminVisual}</div><div><p class="sv-choice-text">Ou tu me laisses faire : chaque semaine, tu reçois un résumé de l’activité de ton site.</p>${summaryVisual}</div></div></section><section class="mq-section sv-section sv-priced" id="prix"><div><h2>${price}&nbsp;€, une fois</h2><p class="mq-launch">Les ${launchCount} premiers : <b>${launch}&nbsp;€</b>.</p></div><div><p>Pour ce prix :</p><ul class="sv-list" data-sv-reveal><li>ton site, que ChatGPT et Claude peuvent lire ;</li><li>ton nom de domaine, la première année ;</li><li>un formulaire de contact et un bouton d’appel ;</li><li>ta fiche Google Business, avec les mêmes infos que ton site ;</li><li>un espace pour voir les visites.</li></ul></div></section><section class="mq-section sv-section sv-priced" id="ensuite"><div><h2>${monthly}&nbsp;€ par mois</h2></div><div><p>L’hébergement, le nom de domaine, les statistiques de visites, et une petite modification par mois.</p><p>Tu veux plus que ça ? Chaque fonction en plus (galerie, menu, prise de rendez-vous, deuxième langue…) coûte ${feature}&nbsp;€.</p><ul class="mq-chips" data-sv-reveal><li>Galerie · ${feature}&nbsp;€</li><li>Menu · ${feature}&nbsp;€</li><li>Prise de rendez-vous · ${feature}&nbsp;€</li><li>Deuxième langue · ${feature}&nbsp;€</li></ul></div></section><section class="mq-section sv-section sv-end" id="contact"><h2>On en parle ?</h2><p>Écris-moi ce que tu fais, je te réponds moi-même.</p><div class="mq-cta"><a class="offer-button" href="${mail}">Me demander mon site</a>${projets("Voir ce que j’ai déjà construit →")}</div></section>`;
  return document(
    "Trouvable et citable par ChatGPT et Claude | HaveSomeCode",
    "Un site que ChatGPT et Claude peuvent lire et citer. 290 €, trois prototypes, tu choisis, en ligne le lendemain.",
    sitesVitrines.path,
    content,
    snapshot,
    {
      header: hero,
      stylesheet: "/assets/home.css",
      script: "/assets/sites-vitrines.js",
    },
  );
}
