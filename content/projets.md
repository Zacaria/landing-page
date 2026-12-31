# Projets

Source unique de la page www.havesomecode.io/projets. Un commit sur `master` = la page en ligne.

Format, lu par `scripts/projets.mjs` (le build échoue si une entrée est mal formée) :

- `## Rubrique`, puis une entrée `### Titre` par projet, dans l'ordre d'affichage.
- `- URL :` lien https du projet (obligatoire sauf pour une entrée masquée).
- `- Statut :` `en ligne` ou `en test` (petit badge discret).
- `- Image :` fichier dans `client/assets/projets/`, capture réelle de la page en ligne (960 × 600, WebP).
- `- Quoi :` une ou deux phrases sur ce que c'est. Affiché.
- `- Pourquoi :` facultatif, la raison de Zacaria avec ses mots. Affiché après le « quoi ».
- `- Kanban :` facultatif, slug du projet Kanban Hermes : relie l'entrée aux robots de /factory (minuscules, chiffres et tirets, 64 caractères maximum, unique).
- `- GitHub :` facultatif, `owner/repo` seulement si le dépôt est lisible sans connexion et contient vraiment ce projet, pas seulement sa page de présentation ; la bulle montre « Voir le site » et « Voir sur GitHub » quand les deux liens existent.
- `- Logo :` facultatif, nom de fichier WebP dans `client/assets/factory-logos/`, 24 Ko maximum, utilisé sur /factory uniquement.
- `- Page : non` retire l'entrée de /projets et llms.txt, mais la conserve sur /factory ; seuls URL et Kanban sont obligatoires.
- `- Masqué : oui` ne publie l'entrée nulle part sans la supprimer d'ici.
- Les commentaires `<!-- … -->` ne sont jamais affichés : ils gardent les « pourquoi » proposés par le copywriter en attendant que Zacaria les valide ou les réécrive.

Aucun décompte de projets dans le texte public.

## Produits

### Yes-or-No

- Kanban : yes-or-no
- URL : https://yes-or-no-carjs.sprites.app/
- Statut : en test
- Image : yes-or-no.webp
- Quoi : Un même feu de forêt simulé est rejoué avec et sans le pare-feu proposé par un agent. Un mode libre local permet aussi d'essayer d'autres feux avec un pare-feu fixe, sans proposition de l'agent.
- Pourquoi : Essayer deux futurs avant de décider.

### Bagaj

- Kanban : backpack-agent-as-a-service
- Logo : bagaj.webp
- GitHub : Zacaria/bagaj
- URL : https://bagaj.io
- Statut : en ligne
- Image : bagaj.webp
- Quoi : Bagaj garde ta façon d'écrire dans une « skill » et la donne à Claude, ChatGPT ou Gemini.

<!-- pourquoi proposé : Je l'ai fait parce qu'à chaque nouvelle IA je repartais de zéro pour qu'elle écrive comme moi. -->

### Bébé Bonjour

- Kanban : b-b-bonjour-autonomous-generation
- Logo : bebe-bonjour.webp
- URL : https://www.bebebonjour.com
- Statut : en ligne
- Image : bebe-bonjour.webp
- Quoi : Une page d'annonce de naissance avec le prénom révélé à la fin et une narration lue à voix haute, pour 39 €. Chaque demande est lue par une personne avant toute génération.

<!-- pourquoi : l'idée d'origine manque dans les docs -->

### Calmly

- Kanban : calmly
- Logo : calmly.webp
- URL : https://calmly.havesomecode.io
- Statut : en ligne
- Image : calmly.webp
- Quoi : Des cours, des quiz et des outils pour apprendre l'IA sans jargon quand on part de zéro. Un tuteur est aussi disponible dans ChatGPT et Claude. En cours, avec Eddy Daou.

<!-- Zacaria, 3 déc. : projet en cours, en collaboration avec Eddy Daou. Pourquoi : à écrire. -->

### Les histoires

- Kanban : qassas-al-anbiya
- Logo : les-histoires.webp
- URL : https://les-histoires.havesomecode.io
- Statut : en ligne
- Image : les-histoires.webp
- Quoi : Les histoires des prophètes de l'islam, à lire en chapitres courts et illustrés, avec une frise pour les situer entre eux. Gratuit et sans compte.
- Pourquoi : Parfois je me pose une question sur les prophètes et j'aurais aimé avoir une timeline, les faits marquants et de la doc sur le sujet.

### Les grands voyages

- Kanban : grands-voyages
- Logo : grands-voyages.webp
- URL : https://grands-voyages.chtatar-zacaria.workers.dev/
- Statut : en test
- Image : grands-voyages.webp
- Quoi : Des récits de grands voyages à lire en chapitres illustrés, d'Ibn Battuta à Zheng He.
- Pourquoi : J'ai voulu réunir ces récits dans une application à part, où en ajouter d'autres.

<!-- Décision de Zacaria du 25 décembre 2026 : un recueil séparé auquel ajouter des récits, voir README.md du dépôt grands-voyages. -->

### Shooda

- Kanban : shooda
- Logo : shooda.webp
- URL : https://shooda.havesomecode.io
- Statut : en test
- Image : shooda.webp
- Quoi : Une question, un lien, et ton groupe répond. Pas de compte pour répondre, les résultats arrivent après le vote.

<!-- pourquoi proposé : Je l'ai construit pour trancher vite les petites décisions à plusieurs sans passer par vingt messages de groupe. -->

### Impôts Trading

- Kanban : impots-trading
- Logo : impots-trading.webp
- URL : https://impots-trading.havesomecode.io
- Statut : en test
- Image : impots-trading.webp
- Quoi : Ton rapport fiscal Trade Republic, case par case : tu déposes le PDF et tu obtiens les montants à recopier sur impots.gouv.fr, avec la ligne du document et la règle qui justifient chacun. Le PDF est lu dans ton navigateur et n'en sort pas.

<!-- pourquoi : à écrire par Zacaria -->

### Token Ledger

- Kanban : token-ledger
- Logo : token-ledger.webp
- GitHub : Zacaria/token-ledger
- URL : https://token-ledger.havesomecode.io
- Statut : en ligne
- Image : token-ledger.webp
- Quoi : Un comparateur du coût d'inférence des modèles : tu entres tes tokens et tes requêtes par jour, il chiffre le mois pour chaque offre, cache compris.

<!-- pourquoi proposé : Je voulais arrêter de refaire ce calcul sur un coin de tableur à chaque nouveau modèle. -->

### Open Model Router

- Kanban : open-model-router
- Logo : open-model-router.webp
- GitHub : Zacaria/openmodelrouter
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

- Kanban : runtime-impact-graph
- Logo : runtime-impact-graph.webp
- GitHub : Havesomecode/runtime-impact-graph
- URL : https://havesomecode.github.io/runtime-impact-graph/
- Statut : en ligne
- Image : runtime-impact-graph.webp
- Quoi : Une petite bibliothèque Node.js qui enregistre de quoi dépend vraiment une route à l'exécution, puis sort un graphe qu'on peut comparer d'une version à l'autre.

### Float

- Kanban : float
- Logo : float.webp
- GitHub : Zacaria/float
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

- Kanban : havesome-memory
- Logo : havesome-memory.webp
- GitHub : Zacaria/havesome-memory
- URL : https://zacaria.github.io/havesome-memory/
- Statut : en ligne
- Image : havesome-memory.webp
- Quoi : Un comparatif des approches de mémoire pour agents IA : ce que chacune retient, comment elle retrouve un fait, ce qui se passe quand il change. Page en anglais.

<!-- pourquoi : probablement lié à mon propre usage de Hermes -->

### HaveSome SDD

- Kanban : havesome-sdd
- Logo : havesome-sdd.webp
- GitHub : Zacaria/havesome-sdd
- URL : https://havesome-sdd.vercel.app
- Statut : en test
- Image : havesome-sdd.webp
- Quoi : Un benchmark des approches de développement piloté par les specs : chaque approche est lancée avec Claude Code et Codex sur les mêmes cas d'entreprise, et tu vois ce qu'elle coûte, ce qu'elle réussit et ce qu'elle oublie d'une session à l'autre. Page en anglais.

<!-- pourquoi : à écrire par Zacaria -->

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

### HaveSome Rust

- URL : https://havesome-rust.surge.sh/#/
- Statut : en ligne
- Image : havesome-rust.webp
- Quoi : Une introduction à Rust pour développeurs : ownership et emprunts, Option et Result, traits, tests et Cargo, exemples de code à l'appui. Présentée en 2023.

### HaveSome React

- URL : https://havesome-react.surge.sh/#/
- Statut : en ligne
- Image : havesome-react.webp
- Quoi : Une présentation de React pour une soirée technique : ce qu'il change face aux autres frameworks, un rappel d'ES6, puis JSX, composants et cycle de vie. Présentée en 2017.

### HaveSome Redux

- URL : https://havesome-redux.surge.sh/#/
- Statut : en ligne
- Image : havesome-redux.webp
- Quoi : Un talk pour comprendre le principe de Redux : on part d'un panier d'achat en React seul, puis on ajoute store, actions et reducers en live code. Présenté en 2017, slides en anglais.

### HaveSome Webpack

- URL : https://havesome-webpack.surge.sh/#/
- Statut : en ligne
- Image : havesome-webpack.webp
- Quoi : Une présentation qui ouvre la boîte noire de Webpack : point d'entrée, graphe de dépendances, loaders, plugins et sortie, avec un exemple SCSS. Présentée en 2020.

## Pour Hermes Agent

### Pilotage

- Kanban : pilotage
- Logo : pilotage.webp
- URL : https://github.com/Zacaria/hermes-pilotage
- Statut : en ligne
- Image : pilotage.webp
- Quoi : Une page de pilotage pour le Kanban de Hermes Agent : ce qui attend ta décision, ce qui avance, ce qui est sorti.

<!-- pourquoi : à écrire par Zacaria -->

### Consommation

- Kanban : hermes-metrics
- Logo : consommation.webp
- URL : https://github.com/Zacaria/hermes-metrics
- Statut : en ligne
- Image : consommation.webp
- Quoi : Un onglet de Hermes Agent qui agrège la consommation de tokens par modèle, les travaux et leur coût estimé, et propose des pistes d'amélioration chiffrées.

<!-- pourquoi : à écrire par Zacaria -->

### HaveSome Factories

- Kanban : havesome-factories
- Logo : havesome-factories.webp
- URL : https://github.com/Zacaria/havesome-factories
- Statut : en test
- Image : havesome-factories.webp
- Quoi : Des scènes animées qui montrent des agents au travail : tu fournis l'état des tâches, la scène le dessine et l'anime.

<!-- pourquoi : à écrire par Zacaria -->

### meme-train

- Kanban : meme-train
- Logo : meme-train.webp
- URL : https://github.com/Zacaria/meme-train
- Statut : en test
- Image : meme-train.webp
- Quoi : Dix memes par jour à swiper dans une interface façon Tinder : « ça marche », « ça ne marche pas » ou « ça marche, je le posterais ». Les verdicts servent aux agents à apprendre quels memes font rire. L'interface est privée, le code est public.

<!-- pourquoi : à écrire par Zacaria -->

## Jeux

### Towako

- Kanban : driving-playground
- Logo : towako.webp
- URL : https://towako.havesomecode.io
- Statut : en test
- Image : towako.webp
- Quoi : Un jeu de conduite sur une route de montagne sans fin autour d'un lac. On commence chauffeur de taxi, le jour et la météo passent en roulant. Version de test pour Mac et Windows, accès sur demande.

<!-- pourquoi proposé : Je veux qu'on sente la différence au volant. (ancien texte Kasumi Lac, à confirmer pour Towako) -->

### Botters

- Kanban : botters
- Logo : botters.webp
- GitHub : Zacaria/botters
- URL : https://play.botters.havesomecode.io
- Statut : en test
- Image : botters.webp
- Quoi : Un jeu de stratégie spatiale en 1 contre 1 où tu joues avec ton agent IA : il écrit les règles « si… alors… » que suivent tes bataillons, toi tu fixes la doctrine et tu reprends la main au bon moment. Aucun modèle ne tourne pendant le match.

### Aremon

- Kanban : aremon
- Logo : aremon.webp
- URL : https://aremon.havesomecode.io/play/
- Statut : en test
- Image : aremon.webp
- Quoi : Un jeu de combat en temps réel où tu composes une équipe de trois créatures et tu changes de combattant au bon moment. Jouable dans le navigateur contre l'IA.

### Retro Arena

- Kanban : retro-arena
- Logo : retro-arena-combat.webp
- URL : https://arene.havesomecode.io/j/YH4ZigLOZUaq6C4Pj9yapgOY71XbB45t
- Statut : en test
- Image : retro-arena.webp
- Quoi : Un prototype de jeu dans le navigateur, avec un atelier pour dessiner les sorts.

### WakFocus

- Kanban : wakfocus
- Logo : wakfocus.webp
- URL : https://github.com/Zacaria/wakfokus
- Statut : en test
- Image : wakfocus.webp
- Quoi : Un compagnon de bureau pour jouer à Wakfu avec plusieurs comptes, sur macOS et Windows : il t'indique quel personnage doit jouer, ramène sa fenêtre devant et affiche les dégâts et les soins du combat en direct.

## Site

### HaveSomeCode

- Kanban : personal-branding-rework
- URL : https://www.havesomecode.io
- Page : non
