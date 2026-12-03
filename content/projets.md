# Projets : brouillon de contenu

Source pour la page « Projets » de havesomecode.io. Branche de travail, rien n'est déployé.

Règles de lecture :
- Chaque « pourquoi » marqué `<!-- à confirmer -->` est une déduction à partir du README ou des cartes. Zacaria le valide ou le réécrit avec ses mots.
- Statut : « en ligne » = l'URL répond (vérifié avec `curl` le 3 décembre 2026) et le produit est utilisable ; « en test » = accessible mais pas fini, ou jouable seulement chez moi.
- « Visuel » est une note pour le builder, pas du texte de page.
- Aucun décompte de projets dans le texte public.

Ordre proposé : ce qui sert des gens d'abord, puis les outils, puis les guides et présentations, puis les jeux.

---

## Produits

### Bagaj
- URL : https://bagaj.io
- Statut : en ligne
- Texte : Bagaj garde ta façon d'écrire dans une « skill » et la donne à Claude, ChatGPT ou Gemini. Je l'ai fait parce qu'à chaque nouvelle IA je repartais de zéro pour qu'elle écrive comme moi. <!-- à confirmer -->
- Visuel : capture de bagaj.io (section hero) ; logo `backpack/public/icon.png`, `favicon.svg`.

### Bébé Bonjour
- URL : https://www.bebebonjour.com
- Statut : en ligne
- Texte : Une page d'annonce de naissance avec le prénom révélé à la fin et une narration lue à voix haute, pour 39 €. Chaque demande est lue par une personne avant toute génération. <!-- à confirmer : le pourquoi (idée d'origine) manque dans les docs -->
- Visuel : capture de la page d'accueil et d'une annonce d'exemple.

### Calmly
- URL : https://calmly.havesomecode.io
- Statut : en ligne
- Texte : Des cours, des quiz et des outils pour apprendre l'IA sans jargon quand on part de zéro. Un tuteur est aussi disponible dans ChatGPT et Claude. <!-- à confirmer : le pourquoi est celui du README (débutants francophones) ; ajouter ta raison perso -->
- Visuel : capture de l'accueil ; une page de cours.
- Note : le dépôt local `remix-of-ai-simplified` a pour remote `EddyDaou/…`. Vérifier avec Zacaria qui a fait quoi avant d'écrire « j'ai fait » sans nuance.

### Shooda
- URL : https://shooda.havesomecode.io
- Statut : en test (objectif du README : trois amis invités d'ici fin décembre)
- Texte : Une question, un lien, et ton groupe répond. Pas de compte pour répondre, les résultats arrivent après le vote. Je l'ai construit pour trancher vite les petites décisions à plusieurs sans passer par vingt messages de groupe. <!-- à confirmer -->
- Visuel : capture de l'écran de décision (mobile 390 px) ; la page d'accueil est une app Expo, vérifier le rendu.

### Token Ledger
- URL : https://token-ledger.havesomecode.io
- Statut : en ligne
- Texte : Un comparateur du coût d'inférence des modèles : tu entres tes tokens et tes requêtes par jour, il chiffre le mois pour chaque offre, cache compris. Je voulais arrêter de refaire ce calcul sur un coin de tableur à chaque nouveau modèle. <!-- à confirmer -->
- Visuel : capture du graphique de comparaison.

### Open Model Router
- URL : https://open-model-router.vercel.app/
- Statut : en test (le README parle de « prototype en qualification »)
- Texte : Un point d'entrée local qui choisit le modèle à utiliser, garde ce choix pendant une conversation et mesure ce qui a vraiment tourné. Il sert à ne pas payer un gros modèle quand un petit suffit. <!-- à confirmer -->
- Visuel : capture de la landing ; icône OMR Desktop.

### Kibana Log Investigation MCP
- URL : https://havesomecode.github.io/kibana-mcp-server/
- Statut : en ligne
- Texte : Des outils Kibana en lecture seule pour qu'un agent fouille les logs sans rien écrire ni deviner d'index. Né du besoin de laisser un agent enquêter sur de vrais logs sans lui donner la main sur la production. <!-- à confirmer -->
- Visuel : capture de la page du projet.

### Runtime Impact Graph
- URL : https://havesomecode.github.io/runtime-impact-graph/
- Statut : en ligne
- Texte : Une petite bibliothèque Node.js qui enregistre de quoi dépend vraiment une route à l'exécution, puis sort un graphe qu'on peut comparer d'une version à l'autre. <!-- à confirmer : pourquoi absent des docs -->
- Visuel : capture de la démo interactive (ville guide).

### Float
- URL : https://zacaria.github.io/float/
- Statut : en ligne
- Texte : Un petit utilitaire de bureau qui garde une image de référence au-dessus de l'éditeur, avec une opacité réglable. Les images de référence disparaissaient derrière la fenêtre, j'en avais marre.
- Visuel : capture de la page ; fenêtre Float au-dessus d'un éditeur.

### Pathfinding
- URL : https://pathfinding-client.vercel.app/
- Statut : en ligne
- Texte : Une grille qu'on édite pour regarder un algorithme de recherche explorer, choisir son chemin et en payer le coût. Je voulais voir ces algorithmes décider plutôt que les apprendre sur un schéma figé. Moteur en Rust compilé en WebAssembly.
- Visuel : `pathfinding-client/docs/pathfinding-demo.png` (A* résolu).

---

## Guides et présentations

### HaveSome Go
- URL : https://havesome-go.vercel.app
- Statut : en ligne
- Texte : Un guide en français sur Go et ses choix de conception, pour développeurs expérimentés, avec des exemples à modifier dans le navigateur. <!-- à confirmer : le pourquoi (apprendre en l'écrivant ?) -->
- Visuel : capture de l'accueil.

### HaveSome GitOps
- URL : https://havesome-gitops.vercel.app
- Statut : en ligne
- Texte : Un guide GitOps pour ceux qui connaissent Terraform : on suit un changement depuis Git jusqu'au cluster, avec un laboratoire simulé en local. <!-- à confirmer -->
- Visuel : capture du schéma de la boucle de réconciliation.

### HaveSome Kubernetes
- URL : https://havesome-kubernetes.vercel.app
- Statut : en ligne
- Texte : Un guide Kubernetes qui part d'une application web et d'un chart Helm complet, avant la référence. Rien à installer pour le lire. <!-- à confirmer -->
- Visuel : capture de l'accueil (carte nautique de nuit).

### HaveSome OIDC
- URL : https://havesomecode.github.io/havesome-oidc/
- Statut : en ligne
- Texte : Un atelier pour assembler, casser et réparer des échanges OAuth 2.0 et OpenID Connect, avec des données factices. Rien ne sort de ton navigateur. <!-- à confirmer -->
- Visuel : capture de l'atelier (premier jalon).

### HaveSome Memory
- URL : https://zacaria.github.io/havesome-memory/
- Statut : en ligne (page en anglais)
- Texte : Un comparatif des approches de mémoire pour agents IA : ce que chacune retient, comment elle retrouve un fait, ce qui se passe quand il change. Pas de classement unique, chaque résultat reste attribué à sa source. <!-- à confirmer : pourquoi, probablement lié à mon propre usage de Hermes -->
- Visuel : capture de la page ; frise des 36 étapes.

### Agents IA : cheatsheet
- URL : https://havesome-agents.vercel.app
- Statut : en ligne
- Texte : Une page de référence sur les agents de code : vocabulaire, sécurité, évaluation, software factory. La synthèse des cours Harness engineering est dedans. <!-- à confirmer : talk ou notes perso ? -->
- Visuel : capture de l'accueil.

### Git Worktrees avec des agents IA
- URL : https://zacaria.github.io/havesome-worktrees/
- Statut : en ligne
- Texte : Une présentation pour des collègues : comment faire travailler plusieurs agents en parallèle sur un même dépôt avec les worktrees Git. <!-- à confirmer : où et quand présentée ? -->
- Visuel : première diapo (Slidev).

---

## Jeux

### Botters
- URL : https://play.botters.havesomecode.io
- Statut : en test (le README distingue le déploiement actuel de la prochaine version hébergée)
- Texte : Un jeu de stratégie spatiale en 1 contre 1 où tu joues avec ton agent IA : il écrit les règles « si… alors… » que suivent tes bataillons, toi tu fixes la doctrine et tu reprends la main au bon moment. Aucun modèle ne tourne pendant le match. <!-- à confirmer : pourquoi -->
- Visuel : capture d'un match ; clip court si disponible (`botters/docs/`).

### Aremon
- URL : https://aremon.havesomecode.io/play/
- Statut : en test
- Texte : Un jeu de combat en temps réel où tu composes une équipe de trois créatures et tu changes de combattant au bon moment. Jouable dans le navigateur contre l'IA. <!-- à confirmer : pourquoi ; STATE.md note que le ressenti à la manette/clavier reste à valider -->
- Visuel : capture d'un combat (`aremon/reports/` contient des captures de match).

### Retro Arena
- URL : https://retro-arena.vercel.app/
- Statut : en test (prototype « mini-run Incarnam »)
- Texte : Un prototype de jeu dans le navigateur, avec un atelier pour dessiner les sorts. <!-- à confirmer : pourquoi, le README ne le dit pas -->
- Visuel : capture de l'atelier de sorts (/atelier-sorts/).

### Kasumi
- URL : aucune. Jouable uniquement en natif sur le Mac de Zacaria.
- Statut : en test, **ne pas lier** : le circuit et l'audio sont extraits d'un autre jeu et le dépôt reste privé (voir `drive/docs/STATE.md`, question « Publication »).
- Texte : Un jeu de conduite sous Godot avec 41 voitures qui ont chacune leur masse, leur puissance et leur grip. Je veux qu'on sente la différence au volant. <!-- à confirmer : pourquoi ; décider si Kasumi apparaît sur la page tant qu'il n'est pas jouable -->
- Visuel : clip du garage et du circuit à enregistrer sur le Mac (aucun clip public existant).

---

## À décider avec Zacaria

- Kasumi : sur la page ou pas, tant qu'il n'est pas jouable et que les assets ne sont pas à toi ?
- Les jeux et Shooda « en test » : badge visible sur la page, ou entrée discrète ?
- Calmly : le dépôt d'origine est sous un autre compte GitHub. Qui l'a conçu ?
- Écartés faute d'URL publique vérifiée : Meow Fest (démo privée), Run Lens (retiré le 19 octobre 2026), WakFocus, Flowla, Bonatir. À reprendre si l'un d'eux est en ligne.
- Seuls Float et Pathfinding ont un « pourquoi » tiré des phrases de leur README. Tous les autres sont à valider.
