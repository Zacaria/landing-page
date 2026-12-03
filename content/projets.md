# Projets

Source unique de la page www.havesomecode.io/projets. Un commit sur `master` = la page en ligne.

Format, lu par `scripts/projets.mjs` (le build échoue si une entrée est mal formée) :
- `## Rubrique`, puis une entrée `### Titre` par projet, dans l'ordre d'affichage.
- `- URL :` lien https du projet (obligatoire sauf pour une entrée masquée).
- `- Statut :` `en ligne` ou `en test` (petit badge discret).
- `- Image :` fichier dans `client/assets/projets/`, capture réelle de la page en ligne (960 × 600, WebP).
- `- Quoi :` une ou deux phrases sur ce que c'est. Affiché.
- `- Pourquoi :` facultatif, la raison de Zacaria avec ses mots. Affiché après le « quoi ».
- `- Masqué : oui` retire l'entrée de la page sans la supprimer d'ici.
- Les commentaires `<!-- … -->` ne sont jamais affichés : ils gardent les « pourquoi » proposés par le copywriter en attendant que Zacaria les valide ou les réécrive.

Aucun décompte de projets dans le texte public.

## Produits

### Bagaj
- URL : https://bagaj.io
- Statut : en ligne
- Image : bagaj.webp
- Quoi : Bagaj garde ta façon d'écrire dans une « skill » et la donne à Claude, ChatGPT ou Gemini.
<!-- pourquoi proposé : Je l'ai fait parce qu'à chaque nouvelle IA je repartais de zéro pour qu'elle écrive comme moi. -->

### Bébé Bonjour
- URL : https://www.bebebonjour.com
- Statut : en ligne
- Image : bebe-bonjour.webp
- Quoi : Une page d'annonce de naissance avec le prénom révélé à la fin et une narration lue à voix haute, pour 39 €. Chaque demande est lue par une personne avant toute génération.
<!-- pourquoi : l'idée d'origine manque dans les docs -->

### Calmly
- URL : https://calmly.havesomecode.io
- Statut : en ligne
- Image : calmly.webp
- Quoi : Des cours, des quiz et des outils pour apprendre l'IA sans jargon quand on part de zéro. Un tuteur est aussi disponible dans ChatGPT et Claude.
<!-- pourquoi : celui du README (débutants francophones) ; ajouter ta raison perso. Dépôt d'origine sous EddyDaou : ne pas écrire « j'ai fait » sans nuance. -->

### Shooda
- URL : https://shooda.havesomecode.io
- Statut : en test
- Image : shooda.webp
- Quoi : Une question, un lien, et ton groupe répond. Pas de compte pour répondre, les résultats arrivent après le vote.
<!-- pourquoi proposé : Je l'ai construit pour trancher vite les petites décisions à plusieurs sans passer par vingt messages de groupe. -->

### Token Ledger
- URL : https://token-ledger.havesomecode.io
- Statut : en ligne
- Image : token-ledger.webp
- Quoi : Un comparateur du coût d'inférence des modèles : tu entres tes tokens et tes requêtes par jour, il chiffre le mois pour chaque offre, cache compris.
<!-- pourquoi proposé : Je voulais arrêter de refaire ce calcul sur un coin de tableur à chaque nouveau modèle. -->

### Open Model Router
- URL : https://open-model-router.vercel.app/
- Statut : en test
- Image : open-model-router.webp
- Quoi : Un point d'entrée local qui choisit le modèle à utiliser, garde ce choix pendant une conversation et mesure ce qui a vraiment tourné.
<!-- pourquoi proposé : Il sert à ne pas payer un gros modèle quand un petit suffit. -->

### Kibana Log Investigation MCP
- URL : https://havesomecode.github.io/kibana-mcp-server/
- Statut : en ligne
- Image : kibana-mcp.webp
- Quoi : Des outils Kibana en lecture seule pour qu'un agent fouille les logs sans rien écrire ni deviner d'index.
<!-- pourquoi proposé : Né du besoin de laisser un agent enquêter sur de vrais logs sans lui donner la main sur la production. -->

### Runtime Impact Graph
- URL : https://havesomecode.github.io/runtime-impact-graph/
- Statut : en ligne
- Image : runtime-impact-graph.webp
- Quoi : Une petite bibliothèque Node.js qui enregistre de quoi dépend vraiment une route à l'exécution, puis sort un graphe qu'on peut comparer d'une version à l'autre.

### Float
- URL : https://zacaria.github.io/float/
- Statut : en ligne
- Image : float.webp
- Quoi : Un petit utilitaire de bureau qui garde une image de référence au-dessus de l'éditeur, avec une opacité réglable.
- Pourquoi : Les images de référence disparaissaient derrière la fenêtre, j'en avais marre.

### Pathfinding
- URL : https://pathfinding-client.vercel.app/
- Statut : en ligne
- Image : pathfinding.webp
- Quoi : Une grille qu'on édite pour regarder un algorithme de recherche explorer, choisir son chemin et en payer le coût. Moteur en Rust compilé en WebAssembly.
- Pourquoi : Je voulais voir ces algorithmes décider plutôt que les apprendre sur un schéma figé.

## Guides et présentations

### HaveSome Go
- URL : https://havesome-go.vercel.app
- Statut : en ligne
- Image : havesome-go.webp
- Quoi : Un guide en français sur Go et ses choix de conception, pour développeurs expérimentés, avec des exemples à modifier dans le navigateur.

### HaveSome GitOps
- URL : https://havesome-gitops.vercel.app
- Statut : en ligne
- Image : havesome-gitops.webp
- Quoi : Un guide GitOps pour ceux qui connaissent Terraform : on suit un changement depuis Git jusqu'au cluster, avec un laboratoire simulé en local.

### HaveSome Kubernetes
- URL : https://havesome-kubernetes.vercel.app
- Statut : en ligne
- Image : havesome-kubernetes.webp
- Quoi : Un guide Kubernetes qui part d'une application web et d'un chart Helm complet, avant la référence. Rien à installer pour le lire.

### HaveSome OIDC
- URL : https://havesomecode.github.io/havesome-oidc/
- Statut : en ligne
- Image : havesome-oidc.webp
- Quoi : Un atelier pour assembler, casser et réparer des échanges OAuth 2.0 et OpenID Connect, avec des données factices. Rien ne sort de ton navigateur.

### HaveSome Memory
- URL : https://zacaria.github.io/havesome-memory/
- Statut : en ligne
- Image : havesome-memory.webp
- Quoi : Un comparatif des approches de mémoire pour agents IA : ce que chacune retient, comment elle retrouve un fait, ce qui se passe quand il change. Page en anglais.
<!-- pourquoi : probablement lié à mon propre usage de Hermes -->

### Agents IA : cheatsheet
- URL : https://havesome-agents.vercel.app
- Statut : en ligne
- Image : havesome-agents.webp
- Quoi : Une page de référence sur les agents de code : vocabulaire, sécurité, évaluation, software factory.
<!-- à confirmer : talk ou notes perso ? La synthèse des cours Harness engineering est dedans. -->

### Git Worktrees avec des agents IA
- URL : https://zacaria.github.io/havesome-worktrees/
- Statut : en ligne
- Image : havesome-worktrees.webp
- Quoi : Une présentation : comment faire travailler plusieurs agents en parallèle sur un même dépôt avec les worktrees Git.
<!-- à confirmer : où et quand présentée ? -->

## Jeux

### Botters
- URL : https://play.botters.havesomecode.io
- Statut : en test
- Image : botters.webp
- Quoi : Un jeu de stratégie spatiale en 1 contre 1 où tu joues avec ton agent IA : il écrit les règles « si… alors… » que suivent tes bataillons, toi tu fixes la doctrine et tu reprends la main au bon moment. Aucun modèle ne tourne pendant le match.

### Aremon
- URL : https://aremon.havesomecode.io/play/
- Statut : en test
- Image : aremon.webp
- Quoi : Un jeu de combat en temps réel où tu composes une équipe de trois créatures et tu changes de combattant au bon moment. Jouable dans le navigateur contre l'IA.

### Retro Arena
- URL : https://retro-arena.vercel.app/
- Statut : en test
- Image : retro-arena.webp
- Quoi : Un prototype de jeu dans le navigateur, avec un atelier pour dessiner les sorts.

### Kasumi
- Statut : en test
- Masqué : oui
- Quoi : Un jeu de conduite sous Godot avec 41 voitures qui ont chacune leur masse, leur puissance et leur grip.
<!-- Masqué en attendant la réponse de Zacaria (sur la page ou pas, tant qu'il n'est pas jouable hors de son Mac et que le circuit et l'audio viennent d'un autre jeu). Pas d'URL publique, ne pas lier. Pourquoi proposé : Je veux qu'on sente la différence au volant. -->
