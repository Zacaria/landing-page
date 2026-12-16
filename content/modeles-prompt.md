# Prompts à copier : modèles de tableurs

Deux textes à coller dans un agent (ChatGPT, Claude, Gemini, Copilot), à poser sur https://www.havesomecode.io/modeles. Le texte à copier est le bloc de citation, sans la ligne de titre.

Pour le builder : bouton « Copier » sur chaque bloc. Dans le prompt « un modèle », une seule variable : `[NOM DU MODÈLE]`, à remplacer par le tableur choisi. Variante liée à chaque carte : le nom et l'URL sont déjà remplis (tableau en bas). Les URL ont été vérifiées en ligne le 16 décembre 2026.

## Prompt 1 : un modèle

Libellé du bouton : « Copier le prompt pour ce modèle »

```
Tu m'aides à installer un modèle de tableur dans mon Google Sheets.

Le modèle : [NOM DU MODÈLE]
Son fichier : [URL DU FICHIER]

Étapes :
1. Télécharge le fichier à cette adresse. Si tu ne peux pas, dis-le-moi et indique-moi comment l'importer moi-même : dans Google Sheets, Fichier > Importer, puis le fichier.
2. Importe-le dans mon Google Sheets, dans un nouveau fichier. N'écrase aucun fichier existant.
3. Ouvre le tableur et décris-moi ses colonnes et ses cellules de réglage.
4. Pose-moi les questions qu'il te faut pour remplacer les lignes d'exemple par les données de mon entreprise. Pose-les une par une, en phrases courtes. Si une information te manque, demande-la, ne l'invente pas.
5. Remplace les exemples par mes données. Garde les formules telles quelles. Si une formule ne donne pas le bon résultat, dis-le-moi au lieu de la réécrire en silence.

Règles :
- N'envoie rien à personne. Ne partage pas le fichier.
- Ne supprime rien, ni dans ce fichier ni ailleurs dans mon Drive.
- Avant tout partage, montre-moi le résultat et attends mon accord.
- À la fin, dis-moi ce que tu as fait, et ce que je dois vérifier moi-même.
```

## Prompt 2 : tous les modèles

Libellé du bouton : « Copier le prompt pour les trois modèles »

```
Tu m'aides à installer trois modèles de tableurs dans mon Google Sheets.

Les fichiers :
- Grille de prix : https://www.havesomecode.io/assets/modeles/grille-de-prix.xlsx
- Suivi des devis : https://www.havesomecode.io/assets/modeles/suivi-des-devis.xlsx
- Échéances : https://www.havesomecode.io/assets/modeles/echeances.xlsx

Étapes :
1. Télécharge les trois fichiers. Si tu ne peux pas, dis-le-moi et indique-moi comment les importer moi-même : dans Google Sheets, Fichier > Importer, puis le fichier.
2. Importe-les dans mon Google Sheets, chacun dans un nouveau fichier. N'écrase aucun fichier existant.
3. Ouvre chaque tableur et décris-moi ses colonnes et ses cellules de réglage.
4. Pose-moi les questions qu'il te faut pour remplacer les lignes d'exemple par les données de mon entreprise. Pose-les une par une, en phrases courtes. Commence par les réglages de la grille de prix : taux horaire, marge par défaut, TVA. Passe ensuite à mes prestations, puis au délai de relance des devis et aux échéances à suivre. Si une information te manque, demande-la, ne l'invente pas.
5. Remplace les exemples par mes données. Garde les formules telles quelles. Si une formule ne donne pas le bon résultat, dis-le-moi au lieu de la réécrire en silence.
6. Relie les tableurs quand ils partagent une donnée. Par exemple, les prestations de la grille de prix peuvent alimenter l'objet et le montant des devis. Propose-moi chaque lien avant de le créer, et n'en crée aucun que je n'ai pas accepté.

Règles :
- N'envoie rien à personne. Ne partage aucun fichier.
- Ne supprime rien, ni dans ces fichiers ni ailleurs dans mon Drive.
- Avant tout partage, montre-moi le résultat et attends mon accord.
- À la fin, dis-moi ce que tu as fait, et ce que je dois vérifier moi-même.
```

## Valeurs pour le prompt 1, par carte

| Modèle | `[NOM DU MODÈLE]` | `[URL DU FICHIER]` |
|---|---|---|
| Grille de prix | Grille de prix | https://www.havesomecode.io/assets/modeles/grille-de-prix.xlsx |
| Suivi des devis | Suivi des devis | https://www.havesomecode.io/assets/modeles/suivi-des-devis.xlsx |
| Échéances | Échéances | https://www.havesomecode.io/assets/modeles/echeances.xlsx |

## Notes pour le builder

- Ce fichier est la source des boutons de `/modeles` : `scripts/outils.mjs` lit le libellé et le bloc de code de chaque section « ## Prompt » à la construction, et remplit `[NOM DU MODÈLE]` / `[URL DU FICHIER]` depuis `content/modeles.json`. Garder ce format (libellé, puis un seul bloc de code).
- Les trois fichiers sont aujourd'hui indépendants (aucune formule ne lit un autre fichier). C'est pourquoi l'étape 6 du prompt 2 demande l'accord avant chaque lien.
- Rien sur la réussite de l'agent n'est promis dans la page. Si une phrase d'introduction est ajoutée au-dessus des boutons, elle doit rester dans ce sens : « Collez ce texte dans votre agent. Vérifiez le résultat. »
