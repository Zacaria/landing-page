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
- Pourquoi : Je discutais avec Claire : ses messages sont ultra naturels, mais l'IA est pour elle un outil, pas une passion, et elle ne peut pas investir du temps dans des skills. Bagaj capitalise sur ses corrections au fil de l'usage, même si demain il faut passer de Claude à Gemini. <!-- source : ta phrase mot pour mot, carte t_3f90f625 du 3 déc. 2026 ; confiance : haute ; à corriger par Zacaria -->
- Visuel : capture de bagaj.io (section hero) ; logo `backpack/public/icon.png`, `favicon.svg`.

### Bébé Bonjour
- URL : https://www.bebebonjour.com
- Statut : en ligne
- Texte : Une page d'annonce de naissance avec le prénom révélé à la fin et une narration lue à voix haute, pour 39 €. Chaque demande est lue par une personne avant toute génération. <!-- à confirmer : le pourquoi (idée d'origine) manque dans les docs -->
- Pourquoi : Je voulais qu'une naissance s'annonce autrement qu'avec un message de groupe : une page, le prénom révélé à la fin, une voix qui raconte, et que d'autres parents puissent en avoir une. <!-- source : dépôt `happy` « Bayane Announcement » (fév. 2026, narration AR/FR) puis bebebonjour-landing init 27 fév. 2026. Lien avec Bayane non confirmé ; confiance : basse ; à corriger par Zacaria -->
- Visuel : capture de la page d'accueil et d'une annonce d'exemple.

### Calmly
- URL : https://calmly.havesomecode.io
- Statut : en cours, avec Eddy Daou
- Texte : Des cours, des quiz et des outils pour apprendre l'IA sans jargon quand on part de zéro. Un tuteur est aussi disponible dans ChatGPT et Claude. <!-- à confirmer : le pourquoi est celui du README (débutants francophones) ; ajouter ta raison perso -->
- Pourquoi : Des gens autour de moi veulent s'y mettre mais le jargon les perd. Calmly part de zéro, en français, avec Eddy Daou. <!-- source : README et docs/STATE.md de remix-of-ai-simplified (« débutants francophones, sans jargon ») ; dépôt ia-facile-landing (avril 2026). Raison perso non trouvée ; confiance : basse ; à corriger par Zacaria -->
- Visuel : capture de l'accueil ; une page de cours.
- Note : le dépôt local `remix-of-ai-simplified` a pour remote `EddyDaou/…`. Vérifier avec Zacaria qui a fait quoi avant d'écrire « j'ai fait » sans nuance.

### Shooda
- URL : https://shooda.havesomecode.io
- Statut : en test (objectif du README : trois amis invités d'ici fin décembre)
- Texte : Une question, un lien, et ton groupe répond. Pas de compte pour répondre, les résultats arrivent après le vote. Je l'ai construit pour trancher vite les petites décisions à plusieurs sans passer par vingt messages de groupe. <!-- à confirmer -->
- Pourquoi : Pour décider vite d'une petite chose à plusieurs, on finit avec vingt messages de groupe et une réponse trop tard. Une question, un lien, la réponse arrive tant que ça compte. <!-- source : openspec/changes/launch-private-live-decisions/proposal.md, section Why ; confiance : haute ; à corriger par Zacaria -->
- Visuel : capture de l'écran de décision (mobile 390 px) ; la page d'accueil est une app Expo, vérifier le rendu.

### Token Ledger
- URL : https://token-ledger.havesomecode.io
- Statut : en ligne
- Texte : Un comparateur du coût d'inférence des modèles : tu entres tes tokens et tes requêtes par jour, il chiffre le mois pour chaque offre, cache compris. Je voulais arrêter de refaire ce calcul sur un coin de tableur à chaque nouveau modèle. <!-- à confirmer -->
- Pourquoi : Je refaisais le calcul du coût d'un modèle sur un coin de tableur à chaque nouveau modèle ; je voulais le chiffrer une fois, cache compris. <!-- source : aucune trace de ton intention : premier commit du 2 déc. 2026, README technique. Déduction ; confiance : basse ; à corriger par Zacaria -->
- Visuel : capture du graphique de comparaison.

### Open Model Router
- URL : https://open-model-router.vercel.app/
- Statut : en test (le README parle de « prototype en qualification »)
- Texte : Un point d'entrée local qui choisit le modèle à utiliser, garde ce choix pendant une conversation et mesure ce qui a vraiment tourné. Il sert à ne pas payer un gros modèle quand un petit suffit. <!-- à confirmer -->
- Pourquoi : Ne pas payer un gros modèle quand un petit suffit, et savoir ce qui a vraiment tourné. <!-- source : README et GATEWAY-SPEC.md ; premier commit du 26 oct. 2026. Ton motif perso non trouvé ; confiance : basse ; à corriger par Zacaria -->
- Visuel : capture de la landing ; icône OMR Desktop.

### Kibana Log Investigation MCP
- URL : https://havesomecode.github.io/kibana-mcp-server/
- Statut : en ligne
- Texte : Des outils Kibana en lecture seule pour qu'un agent fouille les logs sans rien écrire ni deviner d'index. Né du besoin de laisser un agent enquêter sur de vrais logs sans lui donner la main sur la production. <!-- à confirmer -->
- Pourquoi : Je voulais qu'un agent enquête sur de vrais logs autour d'un incident, sans pouvoir rien écrire ni toucher à la production. <!-- source : docs/plans/2026-04-02-001-feat-kibana-log-investigation-plan.md, Problem Frame (cas d'usage réel : corréler logs applicatifs, API et métriques autour d'un déclencheur précis) ; confiance : moyenne ; à corriger par Zacaria -->
- Visuel : capture de la page du projet.

### Runtime Impact Graph
- URL : https://havesomecode.github.io/runtime-impact-graph/
- Statut : en ligne
- Texte : Une petite bibliothèque Node.js qui enregistre de quoi dépend vraiment une route à l'exécution, puis sort un graphe qu'on peut comparer d'une version à l'autre. <!-- à confirmer : pourquoi absent des docs -->
- Pourquoi : Je voulais savoir de quoi une route dépend vraiment quand elle tourne, pas ce que laissent croire les imports. <!-- source : README (« ne lit pas les imports ») ; docs/spikes/001-generic-impact-planner. Motif d'origine non trouvé ; confiance : basse ; à corriger par Zacaria -->
- Visuel : capture de la démo interactive (ville guide).

### Float
- URL : https://zacaria.github.io/float/
- Statut : en ligne
- Texte : Un petit utilitaire de bureau qui garde une image de référence au-dessus de l'éditeur, avec une opacité réglable. Les images de référence disparaissaient derrière la fenêtre, j'en avais marre.
- Pourquoi : Les images de référence disparaissaient derrière l'éditeur. Je voulais un petit outil qui les garde au-dessus. <!-- source : README de float : « Float started with a small annoyance » ; confiance : haute ; à corriger par Zacaria -->
- Visuel : capture de la page ; fenêtre Float au-dessus d'un éditeur.

### Pathfinding
- URL : https://pathfinding-client.vercel.app/
- Statut : en ligne
- Texte : Une grille qu'on édite pour regarder un algorithme de recherche explorer, choisir son chemin et en payer le coût. Je voulais voir ces algorithmes décider plutôt que les apprendre sur un schéma figé. Moteur en Rust compilé en WebAssembly.
- Pourquoi : Je voulais regarder des algorithmes de recherche décider, au lieu de les apprendre sur un schéma figé. <!-- source : README de pathfinding-client : « I built this demo because… » ; confiance : haute ; à corriger par Zacaria -->
- Visuel : `pathfinding-client/docs/pathfinding-demo.png` (A* résolu).

---

## Guides et présentations

### HaveSome Go
- URL : https://havesome-go.vercel.app
- Statut : en ligne
- Texte : Un guide en français sur Go et ses choix de conception, pour développeurs expérimentés, avec des exemples à modifier dans le navigateur. <!-- à confirmer : le pourquoi (apprendre en l'écrivant ?) -->
- Pourquoi : Un guide pour développeurs expérimentés qui veulent comprendre les choix de conception de Go, pas seulement la syntaxe. <!-- source : README havesome-go. Pourquoi perso (apprendre en l'écrivant ?) non trouvé ; confiance : basse ; à corriger par Zacaria -->
- Visuel : capture de l'accueil.

### HaveSome GitOps
- URL : https://havesome-gitops.vercel.app
- Statut : en ligne
- Texte : Un guide GitOps pour ceux qui connaissent Terraform : on suit un changement depuis Git jusqu'au cluster, avec un laboratoire simulé en local. <!-- à confirmer -->
- Pourquoi : Je connais Terraform. Je voulais suivre un changement de Git jusqu'au cluster pour comprendre la boucle de réconciliation. <!-- source : README havesome-gitops (public visé : développeurs familiers de Terraform). Déduction ; confiance : basse ; à corriger par Zacaria -->
- Visuel : capture du schéma de la boucle de réconciliation.

### HaveSome Kubernetes
- URL : https://havesome-kubernetes.vercel.app
- Statut : en ligne
- Texte : Un guide Kubernetes qui part d'une application web et d'un chart Helm complet, avant la référence. Rien à installer pour le lire. <!-- à confirmer -->
- Pourquoi : Je voulais apprendre Kubernetes en partant d'une vraie application web et d'un chart Helm complet, pas de la référence. <!-- source : README et generation-notes.md. Déduction ; confiance : basse ; à corriger par Zacaria -->
- Visuel : capture de l'accueil (carte nautique de nuit).

### HaveSome OIDC
- URL : https://havesomecode.github.io/havesome-oidc/
- Statut : en ligne
- Texte : Un atelier pour assembler, casser et réparer des échanges OAuth 2.0 et OpenID Connect, avec des données factices. Rien ne sort de ton navigateur. <!-- à confirmer -->
- Pourquoi : OAuth et OpenID Connect ne se comprennent qu'en les cassant et en les réparant : j'ai fait un atelier pour ça, avec des données factices. <!-- source : havesome-oidc/OPEN_DESIGN_BRIEF.md (« assembler, casser, réparer »). Motif perso non trouvé ; confiance : basse ; à corriger par Zacaria -->
- Visuel : capture de l'atelier (premier jalon).

### HaveSome Memory
- URL : https://zacaria.github.io/havesome-memory/
- Statut : en ligne (page en anglais)
- Texte : Un comparatif des approches de mémoire pour agents IA : ce que chacune retient, comment elle retrouve un fait, ce qui se passe quand il change. Pas de classement unique, chaque résultat reste attribué à sa source. <!-- à confirmer : pourquoi, probablement lié à mon propre usage de Hermes -->
- Pourquoi : Chaque outil de mémoire pour agents promet de retenir. Je voulais voir ce que chacun retient vraiment, avec des sources. <!-- source : README havesome-memory (comparatif attribué, sans classement) ; lien probable avec ton usage de Hermes. Déduction ; confiance : basse ; à corriger par Zacaria -->
- Visuel : capture de la page ; frise des 36 étapes.

### Agents IA : cheatsheet
- URL : https://havesome-agents.vercel.app
- Statut : en ligne
- Texte : Une page de référence sur les agents de code : vocabulaire, sécurité, évaluation, software factory. La synthèse des cours Harness engineering est dedans. <!-- à confirmer : talk ou notes perso ? -->
- Pourquoi : Je l'ai écrite pour préparer un entretien sur les agents de code et garder au même endroit ce que j'avais compris. <!-- source : premier commit du 18 nov. 2026 : « agents IA interview cheatsheet » ; confiance : moyenne ; à corriger par Zacaria -->
- Visuel : capture de l'accueil.

### Git Worktrees avec des agents IA
- URL : https://zacaria.github.io/havesome-worktrees/
- Statut : en ligne
- Texte : Une présentation pour des collègues : comment faire travailler plusieurs agents en parallèle sur un même dépôt avec les worktrees Git. <!-- à confirmer : où et quand présentée ? -->
- Pourquoi : Avec des agents, un seul dossier de travail devient le goulot : j'ai présenté en 20 minutes comment isoler chaque tâche dans un worktree. <!-- source : slides.md (« The problem we are solving », mai 2026, intro d'équipe de 20 minutes) ; confiance : moyenne ; à corriger par Zacaria -->
- Visuel : première diapo (Slidev).

---

## Jeux

### Botters
- URL : https://play.botters.havesomecode.io
- Statut : en test (le README distingue le déploiement actuel de la prochaine version hébergée)
- Texte : Un jeu de stratégie spatiale en 1 contre 1 où tu joues avec ton agent IA : il écrit les règles « si… alors… » que suivent tes bataillons, toi tu fixes la doctrine et tu reprends la main au bon moment. Aucun modèle ne tourne pendant le match. <!-- à confirmer : pourquoi -->
- Pourquoi : Dans Screeps, il fallait savoir coder pour jouer avec un bot. Avec un agent IA, l'humain devient l'entraîneur : une phrase change le comportement de ses unités. <!-- source : botters/DESIGN.md du 13 oct. 2026 (piliers, précédent Screeps) ; confiance : haute ; à corriger par Zacaria -->
- Visuel : capture d'un match ; clip court si disponible (`botters/docs/`).

### Aremon
- URL : https://aremon.havesomecode.io/play/
- Statut : en test
- Texte : Un jeu de combat en temps réel où tu composes une équipe de trois créatures et tu changes de combattant au bon moment. Jouable dans le navigateur contre l'IA. <!-- à confirmer : pourquoi ; STATE.md note que le ressenti à la manette/clavier reste à valider -->
- Pourquoi : Je voulais un jeu de combat de créatures où l'on choisit son équipe de trois et où le bon changement de combattant fait gagner. <!-- source : aremon/docs/STATE.md (objectif) ; premier commit du 8 avr. 2026 « tick-based tactical duel lab ». Motif d'origine non trouvé ; confiance : basse ; à corriger par Zacaria -->
- Visuel : capture d'un combat (`aremon/reports/` contient des captures de match).

### Retro Arena
- URL : https://retro-arena.vercel.app/
- Statut : en test (prototype « mini-run Incarnam »)
- Texte : Un prototype de jeu dans le navigateur, avec un atelier pour dessiner les sorts. <!-- à confirmer : pourquoi, le README ne le dit pas -->
- Pourquoi : Je voulais retrouver le monde de Dofus Retro en action temps réel, dans le navigateur, sans le vendre. <!-- source : retro-arena/SPEC.md, « Confirmed intent » (non commercial, crédit Ankama, PvP à l'origine) ; confiance : moyenne ; à corriger par Zacaria -->
- Visuel : capture de l'atelier de sorts (/atelier-sorts/).

### Kasumi
- URL : https://kasumi-lac.pages.dev/ (Kasumi Lac, indiquée par Zacaria le 3 déc. 2026)
- Statut : en test. Le jeu complet reste natif sur le Mac de Zacaria, dépôt privé.
- Texte : Un jeu de conduite sous Godot avec 41 voitures qui ont chacune leur masse, leur puissance et leur grip. Je veux qu'on sente la différence au volant. <!-- à confirmer : pourquoi ; décider si Kasumi apparaît sur la page tant qu'il n'est pas jouable -->
- Pourquoi : Je veux qu'on sente la différence entre deux voitures au volant : chacune de mes 41 voitures a sa masse, sa puissance et son grip. <!-- source : carte « Faire conduire différemment les 41 voitures Kasumi » (t_4a10f08c) et drive/README ; confiance : moyenne ; à corriger par Zacaria -->
- Visuel : clip du garage et du circuit à enregistrer sur le Mac (aucun clip public existant).

---

## Validation

Zacaria a répondu « OK » le 19 déc. 2026 sur les 21 phrases « pourquoi » : elles sont validées telles quelles (Calmly et Kasumi Lac mis à jour selon ses consignes du 3 déc.).

## À décider avec Zacaria

- Kasumi : sur la page ou pas, tant qu'il n'est pas jouable et que les assets ne sont pas à toi ?
- Les jeux et Shooda « en test » : badge visible sur la page, ou entrée discrète ?
- Calmly : le dépôt d'origine est sous un autre compte GitHub. Qui l'a conçu ?
- Écartés faute d'URL publique vérifiée : Meow Fest (démo privée), Run Lens (retiré le 19 octobre 2026), WakFocus, Flowla, Bonatir. À reprendre si l'un d'eux est en ligne.
- Seuls Float et Pathfinding ont un « pourquoi » tiré des phrases de leur README. Tous les autres sont à valider.
