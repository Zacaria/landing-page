# Page d’accueil : offre de lancement

La direction A est l’accueil public : accroche, difficultés, démonstrations, outils, méthode, tarifs, engagements et contact avec formulaire de question. La navigation mène aux offres, tarifs, à propos, blog publié et contact. Le portfolio et les conférences sont sur `/a-propos` ; les projets sont sur `/projets`.

Le titre est « Des assistants pour les entrepreneurs : reprenez les heures perdues dans vos mails et vos tableurs. » Le tri des demandes et l’agent devis utilisent l’IA de Google (Gemini), facturée au client selon l’usage. Les autres assistants suivent une règle simple. Outils : Gmail et Google Sheets ; Outlook et Excel sur demande.

Prix HT : tri des demandes 1 500 € (lancement 750 €), point du matin 900 € (450 €), rappel d’échéances 400 € (200 €), veille d’appels d’offres 900 € (450 €), agent devis 1 800 € (900 €), relance des devis et impayés 600 € (300 €), pièces pour le comptable 900 € (450 €). L’agent devis prépare un PDF joint à un brouillon Gmail sans rien envoyer. L’offre de lancement accorde −50 % aux trois premiers entrepreneurs en échange d’une mesure du temps gagné avant et après et de leur accord pour être cités. Diagnostic de 30 minutes gratuit ; suivi optionnel 50 € HT par mois.

Les offres partagent leurs prix entre l’accueil, `/offres`, `llms.txt` et les données structurées JSON-LD, toutes lues dans `scripts/offers.mjs` ; aucun texte ne donne le nombre d’offres, pour qu’en ajouter une ne laisse pas de chiffre faux. Les démonstrations restent lisibles sans JavaScript et en mouvement réduit. La page `/a-propos` conserve un lien vers `/projets`, ainsi que les conférences et notes.
