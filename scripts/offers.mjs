export const offers = [
  {
    id: "tri-des-demandes",
    demo: "tri",
    name: "Tri des demandes",
    text: "Chaque matin, vos demandes de devis sont rangées, avec une réponse prête à relire.",
    price: 1500,
    launch: 750,
    tags: ["Gmail", "IA (Gemini)", "brouillon à relire"],
  },
  {
    id: "point-du-matin",
    demo: "matin",
    name: "Le point du matin",
    text: "Chaque matin, un message court vous dit ce qui attend votre décision.",
    price: 900,
    launch: 450,
    tags: ["Google Sheets", "règle simple"],
  },
  {
    id: "rappel-echeances",
    demo: "echeance",
    name: "Rappel d’échéances",
    text: "TVA, assurances, contrats : la bonne personne est prévenue une semaine avant et la veille.",
    price: 400,
    launch: 200,
    tags: ["Google Agenda", "règle simple"],
  },
  {
    id: "veille-appels-offres",
    demo: "veille",
    name: "Veille d’appels d’offres",
    text: "Chaque lundi, au plus cinq annonces qui vous concernent, avec le lien pour les lire.",
    price: 900,
    launch: 450,
    tags: ["BOAMP", "règle simple"],
  },
  {
    id: "agent-devis",
    demo: "devis",
    name: "Agent devis",
    text: "Une demande arrive : l’agent prépare le devis PDF et le brouillon de réponse. Il n’envoie rien.",
    price: 1800,
    launch: 900,
    tags: ["Gmail", "Google Sheets", "IA (Gemini)", "devis PDF"],
  },
];

export const euro = (n) =>
  `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0")}\u00a0€`;
export const conditions = `Diagnostic de 30 minutes gratuit. Suivi optionnel : ${euro(50)} HT par mois. Pour le tri des demandes et l’agent devis, l’IA de Google (Gemini) est facturée à votre nom, selon l’usage.`;
export const launchDeal =
  "−50 % pour les 3 premiers entrepreneurs. En échange, on mesure ensemble le temps gagné avant et après, et vous acceptez que je cite votre activité.";
