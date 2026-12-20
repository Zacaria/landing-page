# Offres 06 et 07 : relance des devis et impayés, pièces pour le comptable

Format identique à `scripts/offers.mjs` (id, nom, phrase d'accroche, prix, lancement, tags) et aux fiches de `scripts/render.mjs` (Je vous livre, Vous gardez, Mise en place, Prix). `offers.mjs` n'est pas modifié ; le builder intègre ces entrées.

---

## 06. Relance des devis et impayés

```js
{
  id: "relance-devis-impayes",
  name: "Relance des devis et impayés",
  text: "Un devis sans réponse ou une facture en retard : le brouillon de relance est prêt dans Gmail, à relire.",
  price: 600,
  launch: 300,
  tags: ["Gmail", "Google Sheets", "règle simple", "brouillon à relire"],
}
```

**Titre.** Relance des devis et impayés

**Accroche.** Un devis sans réponse ou une facture en retard : le brouillon de relance est prêt dans Gmail, à relire.

**Je vous livre.** Une règle qui lit votre tableur de suivi (le même que celui de l'agent devis et du point du matin) et prépare un brouillon de relance dans Gmail sept jours, puis quinze jours après la date du devis ou de la facture. Le montant et la date viennent de la ligne du tableur. Les relances en attente apparaissent dans le point du matin.

**Vous gardez.** L'envoi : la relance reste un brouillon, vous la relisez, vous la modifiez si besoin, vous cliquez sur Envoyer. Le tableur et ses statuts, que vous tenez à jour : une ligne marquée « accepté » ou « payé » n'est plus relancée. Les deux modèles de message, que vous réécrivez à votre façon.

**Mise en place.** Quelques jours.

**Prix.** À partir de 600 € HT. Offre de lancement : 300 € HT pour les 3 premiers entrepreneurs.

**Texte du visuel (aria-label).** Un devis du tableur et deux brouillons de relance, à sept et quinze jours.

**Visuel, contenu proposé.** Ligne de tableur « Devis · Prises chambre · 1 240 € · envoyé le 2 » ; deux brouillons « J+7 » et « J+15 » avec la pastille « Relire et envoyer ». Montants et dates d'illustration, sans étiquette « exemple ».

---

## 07. Pièces pour le comptable

```js
{
  id: "pieces-comptable",
  name: "Pièces pour le comptable",
  text: "Les pièces jointes de vos mails sont rangées par mois dans Drive, avec un tableau qui montre ce qui manque.",
  price: 900,
  launch: 450,
  tags: ["Gmail", "Google Drive", "Google Sheets", "règle simple", "brouillon à relire"],
}
```

**Titre.** Pièces pour le comptable

**Accroche.** Les pièces jointes de vos mails sont rangées par mois dans Drive, avec un tableau qui montre ce qui manque.

**Je vous livre.** Le rangement des pièces jointes des mails que vous désignez (factures fournisseurs, justificatifs) dans un dossier Drive par mois, avec un tableau récapitulatif : date, expéditeur, nom du fichier, lien. Quand une pièce attendue manque en fin de mois, un brouillon de mail de rappel est préparé dans Gmail.

**Vous gardez.** L'envoi du rappel : c'est un brouillon, vous le relisez et vous l'envoyez. La liste des expéditeurs et des pièces attendues, que vous complétez quand vous changez de fournisseur. Le partage du dossier avec votre comptable, que vous accordez vous-même.

**Mise en place.** Environ une semaine, dont un essai sur un mois de vos vrais mails.

**Prix.** À partir de 900 € HT. Offre de lancement : 450 € HT pour les 3 premiers entrepreneurs.

**Texte du visuel (aria-label).** Des pièces jointes rangées dans un dossier par mois, un tableau récapitulatif et un rappel pour la pièce manquante.

**Visuel, contenu proposé.** Dossiers « Octobre », « Novembre », « Décembre » ; tableau de quatre lignes dont une « manquante » ; brouillon de rappel avec la pastille « Relire et envoyer ».

---

## Pour le builder

- Le numéro « 05 » devient « 06 » et « 07 » ; l'éventail du hero passe à sept fiches. Intégré : le titre devient « De petites choses qui vous font gagner du temps », sans nombre, et les tests, `llms.txt`, le JSON-LD et les méta-descriptions lisent la liste de `scripts/offers.mjs`.
- La phrase des conditions (« Pour le tri des demandes et l'agent devis, l'IA de Google (Gemini) est facturée… ») reste telle quelle : ces deux offres n'utilisent pas d'IA.
- Aucun gain chiffré ni nombre de places nouveau : la règle de lancement est celle de `launchDeal`.

## Hypothèses à confirmer par Zacaria

- Délais de mise en place (quelques jours ; environ une semaine) : estimations de ma part, non données dans la carte.
- « Une ligne marquée accepté ou payé n'est plus relancée » : comportement que j'ai supposé pour que la règle soit crédible ; à confirmer avec la conception.
- J+7 / J+15 comptés depuis la date du devis ou de la facture dans le tableur (la carte ne précise pas : date d'envoi ou date d'échéance).
- « Fin de mois » comme moment du rappel de pièce manquante : choix de l'agent.
