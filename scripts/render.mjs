import { offers, offerList, euro, conditions, launchDeal } from "./offers.mjs";
import { renderHome } from "./home.mjs";
import { validateArticle, validateSnapshot } from "./schema.mjs";
export const ORIGIN = "https://www.havesomecode.io";
export function escape(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function anchor(href, label, attrs = "") {
  return `<a href="${escape(href)}"${attrs}>${label}</a>`;
}
function paragraphs(value) {
  return value
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((p) => `<p>${escape(p)}</p>`)
    .join("\n");
}
function spans(items) {
  return items
    .map((s) => {
      let result = escape(s.text);
      for (const [key, tag] of [
        ["code", "code"],
        ["bold", "strong"],
        ["italic", "em"],
        ["strike", "s"],
      ])
        if (s[key]) result = `<${tag}>${result}</${tag}>`;
      if (s.href) result = anchor(s.href, result, ' rel="noopener noreferrer"');
      return result;
    })
    .join("");
}
export function renderArticleBody(article) {
  validateArticle(article);
  let output = "",
    list = "";
  for (const b of article.blocks) {
    const current =
      b.kind === "bulleted_list_item"
        ? "ul"
        : b.kind === "numbered_list_item"
          ? "ol"
          : "";
    if (list !== current) {
      if (list) output += `</${list}>\n`;
      if (current) output += `<${current}>`;
      list = current;
    }
    const text = spans(b.spans);
    if (current) {
      output += `<li>${text}</li>`;
      continue;
    }
    switch (b.kind) {
      case "heading_1":
        output += `<h2>${text}</h2>`;
        break;
      case "heading_2":
        output += `<h3>${text}</h3>`;
        break;
      case "heading_3":
        output += `<h4>${text}</h4>`;
        break;
      case "paragraph":
        output += `<p>${text}</p>`;
        break;
      case "quote":
        output += `<blockquote>${text}</blockquote>`;
        break;
      case "divider":
        output += "<hr />";
        break;
      case "code":
        output += `<pre><code>${escape(b.spans.map((s) => s.text).join(""))}</code></pre>`;
        break;
      case "image":
        output += `<figure><img src="${escape(b.asset)}" alt="${escape(b.spans.map((s) => s.text).join(""))}" loading="lazy" />${text ? `<figcaption>${text}</figcaption>` : ""}</figure>`;
        break;
    }
    output += "\n";
  }
  if (list) output += `</${list}>`;
  return output;
}
const theme = `<div class="theme-control" role="group" aria-label="Apparence"><span class="theme-label">Thème :</span><div class="theme-options">${[
  ["light", "Clair"],
  ["dark", "Sombre"],
  ["system", "Auto"],
]
  .map(
    ([mode, label]) =>
      `<button type="button" class="theme-choice" data-mode="${mode}" aria-pressed="false"${mode === "system" ? ' aria-label="Auto : suivre le thème de l’appareil"' : ""}>${label}</button>`,
  )
  .join("")}</div></div>`;

const biographyTitle = "Zacaria Chtatar, développeur";
const biography =
  "Je construis des logiciels depuis plus de dix ans, et je dirige des équipes techniques depuis plusieurs années. Je suis aujourd’hui lead développeur chez Club Med. Je suis indépendant et je travaille depuis la France.";
export const specimens = [
  {
    id: "tri",
    title: "Le tri des demandes",
    text: "Chaque mail est rangé, avec un brouillon de réponse prêt à relire.",
    tags: ["mails", "tableur", "validation humaine"],
    label: "Trois demandes prêtes, deux à compléter et une urgente.",
    visual: `<div class="bins"><div class="bin"><b>3</b><span>Prêt</span></div><div class="bin"><b>2</b><span>À compléter</span></div><div class="bin"><b>1</b><span>Urgent</span></div></div>`,
  },
  {
    id: "matin",
    title: "Le point du matin",
    text: "À 9 h, un mail court : ce qui avance, ce qui attend, ce qui est en retard.",
    tags: ["google sheets", "lecture seule"],
    label: "Un mail récapitule les avancées, les décisions et les retards.",
    visual: `<div class="mail"><strong class="subject">Point du matin du 11/05 : 2 avancés, 3 à décider, 1 en retard</strong><div class="mail-line"><b class="mail-reveal">Ce qui a avancé</b><span class="mail-entry mail-reveal">· Devis D001 · Boulangerie Lefort → à valider</span><span class="mail-entry mail-reveal">· Nouveau : devis D013 · Pâtisserie du Moulin</span></div><div class="mail-line"><b class="mail-reveal">À votre décision</b><span class="mail-entry mail-reveal">· Devis D004 · Atelier des Saules · 13/05</span><span class="mail-entry mail-reveal">· Remise D013 · 22/05</span></div><div class="mail-line late"><b class="mail-reveal">En retard</b><span class="mail-entry mail-reveal">· Facture F002 · Garage des Tilleuls · 3 j</span></div></div>`,
  },
  {
    id: "echeance",
    title: "Le rappel d’échéance",
    text: "À J-7 puis J-1, la bonne personne est prévenue. Rien de plus.",
    tags: ["agenda", "message"],
    label:
      "Deux rappels, à J-7 et J-1, précèdent l’échéance TVA ; Marc est prévenu.",
    visual: `<div class="tl"><span class="mk mark-seven">J-7</span><span class="mk mark-one">J-1</span><span class="mk due">TVA</span><span class="cur"></span></div><div class="toast"><b>Rappel</b> · TVA à déclarer demain → Marc</div>`,
  },
  {
    id: "devis",
    title: "L’agent devis",
    text: "Une demande de devis arrive : le PDF est chiffré avec votre grille et joint à un brouillon.",
    tags: ["gmail", "devis pdf", "rien n’est envoyé"],
    label:
      "Un brouillon de réponse à Luc avec le devis PDF joint : trois prises et le déplacement, 149 € HT, rien n’est envoyé.",
    visual: `<div class="mail"><strong class="subject">Brouillon · Re: Prises chambre</strong><div class="mail-line"><span class="mail-entry mail-reveal">Bonjour Luc, vous trouverez le devis n° 2026-013 en pièce jointe.</span></div><div class="devis-pdf mail-reveal"><b>Devis 2026-013.pdf</b><span>3 × prise de courant posée<i>114,00 €</i></span><span>Déplacement forfait<i>35,00 €</i></span><span class="devis-total">Total HT<i>149,00 €</i></span></div><span class="devis-hold mail-reveal">Pas envoyé · à relire</span></div>`,
  },
  {
    id: "relance",
    label:
      "Le devis Prises chambre, 1 240 €, reste sans réponse : deux brouillons de relance, à sept et quinze jours, attendent votre relecture.",
    visual: `<div class="mail"><strong class="subject">Brouillon · Relance · devis Prises chambre</strong><div class="mail-line"><b class="mail-reveal">Suivi des devis</b><span class="mail-entry mail-reveal">· Devis · Prises chambre · 1 240 € · envoyé le 2</span></div><div class="mail-line late"><b class="mail-reveal">Sans réponse</b><span class="mail-entry mail-reveal">· J+7 : brouillon de relance prêt</span><span class="mail-entry mail-reveal">· J+15 : seconde relance prête</span></div><span class="devis-hold mail-reveal">Pas envoyé · à relire</span></div>`,
  },
  {
    id: "pieces",
    label:
      "Les pièces jointes des mails rangées par mois : trois en octobre, trois en novembre, deux en décembre ; la facture de téléphone de décembre manque et un rappel attend en brouillon.",
    visual: `<p class="pieces-note">Décembre · facture téléphone manquante · rappel en brouillon</p><div class="bins"><div class="bin"><b>3</b><span>Octobre</span></div><div class="bin"><b>3</b><span>Novembre</span></div><div class="bin"><b>2</b><span>Décembre</span></div></div>`,
  },
  {
    id: "veille",
    title: "Veille missions",
    text: "Chaque lundi à 8 h, au plus cinq missions classées, avec le lien pour les lire.",
    tags: ["sources publiques", "lecture seule"],
    label:
      "Une dizaine d’annonces lues, quatre retenues et classées, chacune avec sa source et son lien.",
    visual: `<div class="veille-list"><p>Lundi 8 h · 4 retenues</p>${[
      ["Architecte solution API", "Free-Work"],
      ["Architecte data & IA", "Free-Work"],
      ["Architecte IA générative", "Free-Work"],
      ["Appli web avec IA", "Codeur"],
    ]
      .map(
        ([title, source], i) =>
          `<div class="veille-row"><b>${i + 1}</b><span>${escape(title)}<small>${source}</small></span><span>lien ↗</span></div>`,
      )
      .join("")}</div>`,
  },
];
export function about(snapshot) {
  return `<section class="about" id="about"><div><h2>${escape(biographyTitle)}</h2><p>${escape(biography)}</p><ul class="markers"><li>Développeur</li><li>Lead technique</li><li>Club Med</li></ul><ul class="contact-links">${snapshot.site.contact.map((c) => `<li>${anchor(c.href, escape(c.label))}</li>`).join("")}</ul></div><img src="/assets/portrait-responsive/portrait-w_600.jpg" alt="Portrait de Zacaria Chtatar" /></section>`;
}

function availableLink(href, snapshot) {
  if (["/blog", "/#posts", "/#search"].includes(href))
    return snapshot.articles.length > 0;
  if (href === "/#topics")
    return snapshot.articles.some((a) => a.topics.length);
  return href !== "/#thinking";
}
export function header(snapshot, article, offers = false) {
  const navigation = snapshot.navigation
    .filter((n) => n.visible && availableLink(n.href, snapshot))
    .sort((a, b) => a.order - b.order)
    .map((n) => anchor(n.href, `[ ${escape(n.label.toUpperCase())} ]`))
    .join("");
  const hero =
    !offers && article
      ? `<header id="top"><p class="author">Zacaria Chtatar · HaveSomeCode</p></header>`
      : "";
  return `${hero}<div class="topline"><p class="brand-line"><a href="/">HAVESOMECODE</a></p><nav aria-label="Navigation principale">${navigation}</nav></div>`;
}
function sidebar(snapshot) {
  return `<section id="contact"><h2>Parlons de votre projet</h2><p>Une prospection à automatiser, des contacts à tenir à jour, un reporting à monter : décrivez votre besoin, je vous réponds.</p><p>Écrivez-moi à <a href="mailto:z@havesomecode.io">z@havesomecode.io</a>.</p><ul class="contact-links">${snapshot.site.contact.map((c) => `<li>${anchor(c.href, `${escape(c.label)} →`)}</li>`).join("")}</ul></section>`;
}
function footer() {
  return `<footer class="footer"><a href="/confidentialite">Confidentialité</a><div class="bottom-note"><p>Zacaria Chtatar · HaveSomeCode</p>${theme}</div></footer>`;
}
// What the site offers, as read by search engines and AI assistants.
// Names and sentences are the ones shown on /offres.
const PERSON_TEXT =
  "Zacaria Chtatar construit des logiciels depuis plus de dix ans et dirige des équipes techniques depuis plusieurs années. Il est aujourd’hui lead développeur chez Club Med. Il est indépendant et travaille depuis la France.";
const CALMLY = "https://calmly.havesomecode.io/";
const CALMLY_TEXT =
  "Des cours clairs, des métaphores simples, des quiz et des outils concrets pour apprendre l'IA sans jargon et sans stress.";
const ORG_TEXT =
  "Des assistants pour les entrepreneurs, dans Gmail et Google Sheets (Outlook et Excel sur demande) : l’IA pour le tri des demandes et l’agent devis, une règle simple pour le reste. Chaque envoi reste soumis à votre accord.";
function structuredData(snapshot) {
  const org = `${ORIGIN}/#organization`,
    person = `${ORIGIN}/#zacaria`;
  const contact = (label) =>
    snapshot.site.contact.find((c) => c.label === label)?.href;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${ORIGIN}/#website`,
        url: `${ORIGIN}/`,
        name: "HaveSomeCode",
        inLanguage: "fr",
        publisher: { "@id": org },
      },
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": org,
        name: "HaveSomeCode",
        url: `${ORIGIN}/`,
        description: ORG_TEXT,
        logo: `${ORIGIN}/assets/social-card.png?v=5`,
        image: `${ORIGIN}/assets/social-card.png?v=5`,
        email: "z@havesomecode.io",
        founder: { "@id": person },
        areaServed: { "@type": "Country", name: "France" },
        knowsLanguage: "fr",
        sameAs: ["https://github.com/Havesomecode"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Offres",
          url: `${ORIGIN}/offres`,
          itemListElement: offers.map(
            ({ id, name, text: description, price }) => ({
              price: String(price),
              priceCurrency: "EUR",
              priceSpecification: {
                "@type": "PriceSpecification",
                price: String(price),
                priceCurrency: "EUR",
                valueAddedTaxIncluded: false,
              },
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name,
                description,
                url: `${ORIGIN}/offres#${id}`,
                provider: { "@id": org },
                areaServed: { "@type": "Country", name: "France" },
              },
            }),
          ),
        },
      },
      {
        "@type": "Person",
        "@id": person,
        name: "Zacaria Chtatar",
        givenName: "Zacaria",
        familyName: "Chtatar",
        url: `${ORIGIN}/a-propos`,
        image: `${ORIGIN}/assets/portrait-responsive/portrait-w_600.jpg`,
        jobTitle: "Lead développeur",
        description: PERSON_TEXT,
        email: "z@havesomecode.io",
        worksFor: [
          { "@id": org },
          { "@type": "Organization", name: "Club Med" },
        ],
        sameAs: [contact("LinkedIn"), contact("GitHub"), contact("CV")].filter(
          Boolean,
        ),
      },
      {
        "@type": "WebApplication",
        "@id": `${CALMLY}#app`,
        name: "Calmly",
        url: CALMLY,
        description: CALMLY_TEXT,
        applicationCategory: "EducationalApplication",
        inLanguage: "fr",
        publisher: { "@id": org },
      },
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}
export function renderLlmsTxt(snapshot, sections) {
  validateSnapshot(snapshot);
  const articles = [...snapshot.articles].sort((a, b) =>
    noteDate(b).localeCompare(noteDate(a)),
  );
  const contact = snapshot.site.contact
    .filter((c) => c.label !== "E-mail")
    .map((c) => `- [${c.label}](${c.href})`)
    .join("\n");
  return `# HaveSomeCode

> HaveSomeCode est l'activité de Zacaria Chtatar, développeur indépendant en France. Il installe, pour les entrepreneurs et les indépendants, des assistants dans les outils qu'ils ont déjà (Gmail et Google Sheets ; Outlook et Excel sur demande) : ${offerList}. Le tri des demandes et l'agent devis utilisent l'IA ; les autres suivent une règle simple. L'agent devis prépare un devis PDF joint à un brouillon et n'envoie rien. Chaque envoi reste soumis à votre accord.

Qui : ${PERSON_TEXT}

Pour qui : les entrepreneurs, indépendants et dirigeants qui perdent du temps sur une tâche répétitive (mails, devis, tableurs, échéances, annonces).

Comment ça commence : une conversation de 30 minutes, sans engagement. Si l'une des offres répond au besoin, on part de là ; sinon, Zacaria dit ce qu'il ferait à votre place, y compris ne rien changer. Un devis écrit avant tout engagement. HaveSomeCode ne vend pas de logiciel.

Contact : [z@havesomecode.io](mailto:z@havesomecode.io)

## Offres

${offers.map(({ id, name, text, price, launch }) => `- [${name}](${ORIGIN}/offres#${id}): ${text} À partir de ${euro(price)} HT ; lancement ${euro(launch)} HT.`).join("\n")}

## Prix

${launchDeal} ${conditions}

## Pages clés

- [Accueil](${ORIGIN}/): l’offre de lancement et les assistants en démonstration.
- [Offres](${ORIGIN}/offres): le détail des offres, ce qui est livré et ce que vous gardez.
- [Calculateur](${ORIGIN}/calculateur): ce que vous coûte une tâche répétitive sur un an, à côté du prix des offres.
- [Modèles gratuits](${ORIGIN}/modeles): trois tableurs pour Excel et Google Sheets (grille de prix, suivi des devis, échéances).
- [À propos](${ORIGIN}/a-propos): qui est Zacaria Chtatar.
${articles.length ? `- [Blog](${ORIGIN}/blog): notes sur les API, l'observabilité et les agents de code.\n` : ""}
## Sites vitrines

- [Être trouvable et citable par ChatGPT et Claude](${ORIGIN}/sites-vitrines): Zacaria fait, pour les entreprises et les indépendants, un site que ChatGPT et Claude peuvent lire et citer. Trois prototypes au choix, 290 € une fois (190 € pour les 10 premiers), puis 9 € par mois. Personne ne contrôle les réponses d'une IA : aucune apparition n'est promise.

## Projets

- [Tous les projets](${ORIGIN}/projets)
${sections.flatMap((section) => section.projects.map((p) => `- [${p.title}](${p.url}): ${p.quoi}`)).join("\n")}
${articles.length ? `\n## Notes\n\n${articles.map((a) => `- [${a.title}](${ORIGIN}/blog/${a.slug}): ${a.excerpt}`).join("\n")}\n` : ""}
## Zacaria Chtatar

${contact}
- [CV pour les IA (llms.txt)](https://cv.havesomecode.io/llms.txt)
`;
}
// Cloudflare Web Analytics, public pages only (previews stay out).
const analyticsSnippet =
  '<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{"token": "04f11759a0bd40a5900231a4e43dc019"}\'></script>';

export function document(title, description, path, content, snapshot, options) {
  return `<!doctype html>
<html lang="fr"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escape(title)}</title><meta name="description" content="${escape(description)}" />
${options.preview ? '<meta name="robots" content="noindex, nofollow" />' : `<link rel="canonical" href="${ORIGIN}${escape(path)}" />`}
<meta property="og:type" content="${path === "/" ? "website" : "article"}" /><meta property="og:title" content="${escape(title)}" /><meta property="og:description" content="${escape(description)}" /><meta property="og:image" content="${ORIGIN}/assets/social-card.png?v=5" /><meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/assets/favicon.ico" sizes="any" /><link rel="preload" href="/assets/fonts/instrument-serif-regular.woff2" as="font" type="font/woff2" crossorigin /><link rel="preload" href="/assets/fonts/geist-regular.woff2" as="font" type="font/woff2" crossorigin /><link rel="preload" href="/assets/fonts/geist-mono.woff2" as="font" type="font/woff2" crossorigin /><link rel="stylesheet" href="/assets/styles.css" />
<link rel="stylesheet" href="/appearance-fallback.css" />${options.stylesheet ? `<link rel="stylesheet" href="${escape(options.stylesheet)}" />` : ""}${options.preview ? "" : '<link rel="stylesheet" href="/api/appearance?target=site" />'}
${path === "/" && !options.preview ? structuredData(snapshot) : ""}<script src="/assets/theme-init.js"></script><script defer src="/assets/site.js"></script>${path === "/" || options.demos ? '<script defer src="/assets/vendor/motion.js"></script><script defer src="/assets/specimens.js"></script>' : path === "/offres" ? '<script defer src="/assets/vendor/motion.js"></script><script defer src="/assets/offres.js"></script>' : ""}${options.script ? `<script defer src="${escape(options.script)}"></script>` : ""}${options.preview ? "" : analyticsSnippet}</head><body>
<a class="skip" href="#main-content">Aller au contenu</a><div class="outer"><div class="site">${options.preview ? '<p class="preview-banner" role="status">APERÇU PRIVÉ · Non publié</p>' : ""}${options.header ?? header(snapshot, path !== "/", path === "/offres")}<main id="main-content">${content}${options.header !== undefined || path === "/offres" ? "" : path === "/" ? "" : sidebar(snapshot)}</main>${footer()}</div></div></body></html>\n`;
}
function noteDate(article) {
  return article.originalPublication?.publishedAt ?? article.publishedAt;
}
function time(date) {
  return `<time datetime="${escape(date)}">${escape(date.slice(0, 10))}</time>`;
}
function articleMeta(article, preview) {
  if (preview && !article.originalPublication) return "";
  return `<p class="article-meta">${time(noteDate(article))}${article.topics.length ? ` · ${escape(article.topics.join(", "))}` : ""}</p>`;
}
export function talk() {
  return `<section class="updates" id="speaking"><h2>Conférences &amp; apprentissage</h2><p class="section-label">HaveSome…</p><ul class="post-list"><li class="post"><a href="https://havesomecode.github.io/havesome-oidc/">HaveSome OIDC</a><span class="meta">Guide interactif · 2026</span><p>OAuth 2.0, OIDC et PKCE à travers un parcours guidé et un laboratoire pratique.</p></li><li class="post"><a href="https://zacaria.github.io/havesome-worktrees/">HaveSome Worktrees</a><span class="meta">Slides · 2026</span><p>Isoler et relire le travail avec les worktrees Git, les agents IA et Codex.</p></li><li class="post"><a href="https://www.youtube.com/watch?v=eSo3e3ugn5g">Rust APIs</a><span class="meta">API Days Paris · 2023</span><p>Oubliez TypeScript : Rust pour construire des API robustes, rapides et économiques.</p><a class="source-link" href="https://havesome-rust-apidays.surge.sh/" aria-label="Voir les slides Rust APIs">Slides →</a></li></ul><a class="more" href="https://github.com/Zacaria/zacaria#links">Toutes les présentations →</a></section>`;
}
export function renderIndex(snapshot, options = {}) {
  return renderHome(snapshot, options);
}
export function renderBlogIndex(snapshot) {
  validateSnapshot(snapshot);
  const articles = [...snapshot.articles].sort((a, b) =>
    noteDate(b).localeCompare(noteDate(a)),
  );
  const content = `<section class="reading blog-index"><p class="section-label">NOTES</p><h1>Blog</h1><p class="lede">Ce que j’apprends en construisant des API, des agents et des équipes.</p><ul class="post-list">${articles.map((a) => `<li class="post">${anchor(`/blog/${a.slug}`, escape(a.title))}<span class="meta">${time(noteDate(a))}</span><p>${escape(a.excerpt)}</p></li>`).join("")}</ul></section>`;
  return document(
    "Blog · Zacaria Chtatar · HaveSomeCode",
    "Notes de Zacaria Chtatar sur les API, l’observabilité et les agents de code.",
    "/blog",
    content,
    snapshot,
    {},
  );
}
export function renderArticle(article, snapshot, options = {}) {
  validateSnapshot(snapshot);
  validateArticle(article);
  const content = `<article class="reading"><a href="/blog">← Toutes les notes</a><p class="section-label">${options.preview ? "APERÇU PRIVÉ" : "NOTE"}</p><h1>${escape(article.title)}</h1>${articleMeta(article, options.preview)}<p class="lede">${escape(article.excerpt)}</p><div class="article-body">${renderArticleBody(article)}</div><a class="more" href="/blog">Retour à toutes les notes →</a></article>`;
  return document(
    article.seo.title,
    article.seo.description,
    `/blog/${article.slug}`,
    content,
    snapshot,
    options,
  );
}

export function renderOffers(snapshot, options = {}) {
  validateSnapshot(snapshot);
  const content = `<section id="offres-top" class="offers-hero"><div><h1>De petites choses qui vous font gagner du temps</h1><p>Chacune règle un seul sujet, se met en place vite, et reste entre vos mains.</p><a class="offer-button" href="#contact">Parlons-en 30 minutes</a><p class="conditions">30 minutes pour en parler, sans engagement. Je ne vends pas de logiciel.</p><p>Gmail et Google Sheets ; Outlook et Excel sur demande.</p></div><div class="offer-fan">${offers.map((o, i) => `<a class="offer-sheet sheet-${i + 1}" href="#${o.id}">${escape(o.sheet ?? o.name)}</a>`).join("")}</div></section><section class="offer-section" id="tri-des-demandes"><div class="offer-copy"><span class="mono">01</span><h2>Tri des demandes</h2><p class="offer-result">${escape(offers[0].text)}</p><dl><dt>Je vous livre</dt><dd>Un tri de votre boîte mail par l’IA (Gemini, dans votre compte Google) en quatre piles (urgent, à répondre, à compléter, à ignorer), un brouillon de réponse rédigé par l’IA pour chaque demande, et un court récapitulatif du matin.</dd><dt>Vous gardez</dt><dd>La main sur chaque envoi : le brouillon attend dans le mail, vous relisez, vous envoyez. Vous mettez à jour une consigne d'une demi-page quand votre activité change.</dd><dt>Mise en place</dt><dd>Environ deux semaines, dont un essai sur vos vrais mails.</dd><dt>Prix</dt><dd>À partir de ${euro(offers[0].price)} HT. Offre de lancement : ${euro(offers[0].launch)} HT pour les 3 premiers entrepreneurs.</dd></dl></div><div class="offer-visual" role="img" aria-label="Des demandes rangées en quatre colonnes et un brouillon à relire." data-offer-visual><div class="offer-sort">${["urgent", "à répondre", "à compléter", "à ignorer"].map((label, i) => `<div class="sort-column"><b>${label}</b><span class="offer-reveal">${["Demande urgente", "Devis à relire", "Information manquante", "Information"][i]}</span>${i === 1 ? '<span class="offer-reveal sort-draft">Brouillon prêt<br /><span class="pill">Relire et envoyer</span></span>' : ""}</div>`).join("")}</div></div></section><section class="offer-section" id="point-du-matin"><div class="offer-copy"><span class="mono">02</span><h2>Le point du matin</h2><p class="offer-result">${escape(offers[1].text)}</p><dl><dt>Je vous livre</dt><dd>Un message envoyé à l'heure de votre choix : devis en attente de réponse, commandes à livrer, factures impayées. Il se nourrit de votre tableur, dans votre compte.</dd><dt>Vous gardez</dt><dd>Le tableur et ses statuts, que vous tenez à jour, et l'heure d'envoi, que vous changez en une case. Je vous remets un mode d'emploi d'une page.</dd><dt>Mise en place</dt><dd>Quelques jours.</dd><dt>Prix</dt><dd>À partir de ${euro(offers[1].price)} HT. Offre de lancement : ${euro(offers[1].launch)} HT pour les 3 premiers entrepreneurs.</dd></dl></div><div class="offer-visual" role="img" aria-label="Un message du matin avec décisions, retards et sujets en cours." data-offer-visual><div class="offer-message"><b>Lundi · 8 h 30</b>${[
    ["Attend votre décision", "Devis en attente de réponse"],
    ["En retard", "Facture impayée"],
    ["En cours", "Commande à livrer"],
  ]
    .map(
      ([title, line]) =>
        `<div class="offer-reveal"><strong>${title}</strong><span>${line}</span></div>`,
    )
    .join(
      "",
    )}</div></div></section><section class="offer-section" id="rappel-echeances"><div class="offer-copy"><span class="mono">03</span><h2>Rappel d'échéances</h2><p class="offer-result">${escape(offers[2].text)}</p><dl><dt>Je vous livre</dt><dd>Vos échéances (TVA, charges, assurances, contrats, contrôles) saisies une fois, avec un rappel une semaine avant et la veille. Le rappel prévient, il ne paie rien et n'envoie rien.</dd><dt>Vous gardez</dt><dd>La liste des dates, que vous complétez quand un contrat est signé ou renouvelé.</dd><dt>Mise en place</dt><dd>Un à deux jours. Si votre agenda partagé fait déjà le travail, je vous le dis et on s'arrête là.</dd><dt>Prix</dt><dd>À partir de ${euro(offers[2].price)} HT. Offre de lancement : ${euro(offers[2].launch)} HT pour les 3 premiers entrepreneurs.</dd></dl></div><div class="offer-visual" role="img" aria-label="Une échéance et ses deux rappels sur une frise." data-offer-visual><div class="offer-timeline"><span class="offer-reveal">une semaine avant</span><span class="offer-reveal">la veille</span><span>échéance</span><i class="offer-cursor"></i></div></div></section><section class="offer-section" id="veille-appels-offres"><div class="offer-copy"><span class="mono">04</span><h2>Veille d'appels d'offres</h2><p class="offer-result">${escape(offers[3].text)}</p><dl><dt>Je vous livre</dt><dd>Une lecture hebdomadaire de sources publiques selon vos critères (métier, zone, taille de marché), au plus cinq annonces avec la raison pour laquelle elles vous correspondent, et rien du tout les semaines sans annonce utile.</dd><dt>Vous gardez</dt><dd>Vos critères, que vous modifiez dans un fichier d'une page. Les réponses aux appels d'offres restent les vôtres : la veille ne candidate à rien.</dd><dt>Mise en place</dt><dd>Environ une semaine, le temps de régler vos critères sur quelques semaines d'annonces.</dd><dt>Prix</dt><dd>À partir de ${euro(offers[3].price)} HT. Offre de lancement : ${euro(offers[3].launch)} HT pour les 3 premiers entrepreneurs.</dd></dl></div><div class="offer-visual" role="img" aria-label="Trois annonces classées avec lieu, raison et lien." data-offer-visual><div class="offer-message"><b>Lundi</b>${["Île-de-France", "Lyon", "À distance"].map((place) => `<div class="offer-reveal offer-ad"><i></i><span>${place}</span><span class="pill">pourquoi vous</span><span>lien ↗</span></div>`).join("")}</div></div></section><section class="offer-section" id="agent-devis"><div class="offer-copy"><span class="mono">05</span><h2>Agent devis</h2><p class="offer-result">${escape(offers[4].text)}</p><dl><dt>Je vous livre</dt><dd>Un agent qui lit chaque demande que vous lui confiez dans Gmail, la chiffre avec votre grille de prix (Google Sheets) et prépare un devis PDF à votre en-tête, joint à un brouillon de réponse de deux ou trois lignes. Ce qui manque est marqué « à préciser » et la question est posée dans le brouillon. C’est la seule offre où l’IA (Gemini, dans votre compte Google) enchaîne seule plusieurs étapes.</dd><dt>Vous gardez</dt><dd>L’envoi : l’agent n’envoie rien, vous relisez le devis et vous cliquez sur Envoyer. Votre grille de prix, que vous tenez à jour, et la numérotation de vos devis.</dd><dt>Mise en place</dt><dd>Environ deux semaines, dont un essai sur vos vraies demandes.</dd><dt>Prix</dt><dd>À partir de ${euro(offers[4].price)} HT. Offre de lancement : ${euro(offers[4].launch)} HT pour les 3 premiers entrepreneurs.</dd></dl></div><div class="offer-visual" role="img" aria-label="Une demande de devis devient un devis PDF chiffré, joint à un brouillon que vous relisez." data-offer-visual><div class="offer-message"><b>Demande · Prises chambre</b>${[
    ["Devis 2026-013.pdf", "3 prises + déplacement · 149,00 € HT"],
    ["Brouillon prêt", "Le devis en pièce jointe"],
    ["Pas envoyé", "Vous relisez, vous envoyez"],
  ]
    .map(
      ([title, line]) =>
        `<div class="offer-reveal"><strong>${title}</strong><span>${line}</span></div>`,
    )
    .join(
      "",
    )}</div></div></section><section class="offer-section" id="relance-devis-impayes"><div class="offer-copy"><span class="mono">06</span><h2>Relance des devis et impayés</h2><p class="offer-result">${escape(offers[5].text)}</p><dl><dt>Je vous livre</dt><dd>Une règle qui lit votre tableur de suivi (le même que celui de l'agent devis et du point du matin) et prépare un brouillon de relance dans Gmail sept jours, puis quinze jours après la date du devis ou de la facture. Le montant et la date viennent de la ligne du tableur. Les relances en attente apparaissent dans le point du matin.</dd><dt>Vous gardez</dt><dd>L'envoi : la relance reste un brouillon, vous la relisez, vous la modifiez si besoin, vous cliquez sur Envoyer. Le tableur et ses statuts, que vous tenez à jour : une ligne marquée « accepté » ou « payé » n'est plus relancée. Les deux modèles de message, que vous réécrivez à votre façon.</dd><dt>Mise en place</dt><dd>Quelques jours.</dd><dt>Prix</dt><dd>À partir de ${euro(offers[5].price)} HT. Offre de lancement : ${euro(offers[5].launch)} HT pour les 3 premiers entrepreneurs.</dd></dl></div><div class="offer-visual" role="img" aria-label="Un devis du tableur et deux brouillons de relance, à sept et quinze jours." data-offer-visual><div class="offer-message"><b>Suivi des devis</b><div><strong>Devis · Prises chambre</strong><span>1 240 € · envoyé le 2</span></div>${[
    ["J+7", "Relance · devis Prises chambre"],
    ["J+15", "Seconde relance · devis Prises chambre"],
  ]
    .map(
      ([day, line]) =>
        `<div class="offer-reveal"><strong>${day} · brouillon prêt</strong><span>${line}</span><span class="pill">Relire et envoyer</span></div>`,
    )
    .join(
      "",
    )}</div></div></section><section class="offer-section" id="pieces-comptable"><div class="offer-copy"><span class="mono">07</span><h2>Pièces pour le comptable</h2><p class="offer-result">${escape(offers[6].text)}</p><dl><dt>Je vous livre</dt><dd>Le rangement des pièces jointes des mails que vous désignez (factures fournisseurs, justificatifs) dans un dossier Drive par mois, avec un tableau récapitulatif : date, expéditeur, nom du fichier, lien. Quand une pièce attendue manque en fin de mois, un brouillon de mail de rappel est préparé dans Gmail.</dd><dt>Vous gardez</dt><dd>L'envoi du rappel : c'est un brouillon, vous le relisez et vous l'envoyez. La liste des expéditeurs et des pièces attendues, que vous complétez quand vous changez de fournisseur. Le partage du dossier avec votre comptable, que vous accordez vous-même.</dd><dt>Mise en place</dt><dd>Environ une semaine, dont un essai sur un mois de vos vrais mails.</dd><dt>Prix</dt><dd>À partir de ${euro(offers[6].price)} HT. Offre de lancement : ${euro(offers[6].launch)} HT pour les 3 premiers entrepreneurs.</dd></dl></div><div class="offer-visual" role="img" aria-label="Des pièces jointes rangées dans un dossier par mois, un tableau récapitulatif et un rappel pour la pièce manquante." data-offer-visual><div class="offer-sort offer-months" data-inbox="Facture carburant.pdf|Facture téléphone.pdf|Fournisseur bois.pdf|Justificatif péage.pdf">${[
    ["Octobre", ["Carburant", "Téléphone", "Bois"]],
    ["Novembre", ["Carburant", "Téléphone", "Bois"]],
    ["Décembre", ["Carburant", "Bois"]],
  ]
    .map(
      ([month, files], i) =>
        `<div class="sort-column"><b>${month}</b>${files.map((file) => `<span class="offer-reveal">${file}.pdf</span>`).join("")}${i === 2 ? '<span class="offer-reveal sort-missing">Téléphone · manquante</span><span class="offer-reveal sort-draft">Rappel prêt<br /><span class="pill">Relire et envoyer</span></span>' : ""}</div>`,
    )
    .join(
      "",
    )}</div></div></section><section class="offer-section"><div><h2>Offre de lancement</h2><p>${launchDeal}</p><p>${conditions}</p><p><a href="/calculateur">Calculez ce que vous coûte une tâche répétitive →</a></p></div></section><section id="conversation" class="conversation"><h2>On commence par une conversation, pas par un package</h2><p>Vous me décrivez une tâche qui vous fait perdre du temps. Si l'un de ces sujets y répond, nous partons de là. Sinon, je vous dis ce que je ferais à votre place, y compris ne rien changer.</p><div class="conversation-steps"><div><strong>30 minutes</strong><span>Je m'arrête ici</span></div><div><strong>Diagnostic</strong><span>Je m'arrête ici</span></div><div><strong>Essai sur une tâche</strong><span>Je m'arrête ici</span></div></div><p>Un devis écrit avant tout engagement.</p></section><section id="contact" class="offers-contact"><h2>Quelle tâche prend trop de temps chez vous ?</h2><p>Écrivez-moi en deux lignes. Je vous réponds pour fixer un appel d'une demi-heure.</p><a class="offer-button" href="mailto:z@havesomecode.io?subject=Parlons-en%2030%20minutes">Parlons-en 30 minutes</a><p><a href="mailto:z@havesomecode.io">z@havesomecode.io</a></p></section>`;
  return document(
    "Offres · HaveSomeCode",
    `Des services pour vous faire gagner du temps : ${offerList}.`,
    "/offres",
    content,
    snapshot,
    options,
  );
}
