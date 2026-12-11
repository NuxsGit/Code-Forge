# F. Forge — Le Guide du Programmeur

**`code-forge`** est une publication éducative interactive, **100 % gratuite et 100 % statique** : aucun backend, aucune base de données, aucun compte utilisateur. L'ensemble du site est pré-rendu par **SvelteKit** et servi par **GitHub Pages**, tandis que la logique pédagogique (analyse de code, simulations d'algorithmes, schémas mémoire, rangs) est exécutée par un **moteur Rust compilé en WebAssembly** — avec un miroir JavaScript exact pour que le site reste utilisable sans le module binaire.

> **Dix tomes, cent leçons.** De la représentation d'un entier sur huit bits jusqu'à l'interopérabilité `unsafe` et aux macros procédurales : un seul parcours, continu, du métal vers l'abstraction.
>
> **Publié aujourd'hui** : Tome I *Les Fondations & Le Métal* (leçons 01–10) et Tome II *L'Ownership & Le Modèle Mémoire* (leçons 11–20). Les tomes III à X affichent l'avis « notice en préparation » et seront livrés aux étapes suivantes.

---

## Sommaire

1. [Direction artistique](#1-direction-artistique)
2. [Architecture technique](#2-architecture-technique)
3. [Arborescence](#3-arborescence)
4. [Installation locale](#4-installation-locale)
5. [Compiler le moteur Rust WebAssembly](#5-compiler-le-moteur-rust-webassembly)
6. [Commandes npm](#6-commandes-npm)
7. [Déploiement GitHub Pages](#7-déploiement-github-pages)
8. [Contenu pédagogique](#8-contenu-pédagogique)
9. [Progression, réglages et accessibilité](#9-progression-réglages-et-accessibilité)
10. [Choix techniques notables](#10-choix-techniques-notables)
11. [État du projet](#11-état-du-projet)

---

## 1. Direction artistique

L'interface reprend le langage visuel d'une **revue éditoriale imprimée sur papier vélin** : filets de `1px`, hiérarchie typographique stricte, métadonnées en petites capitales monospace, rouge carmin employé avec parcimonie (monogramme `F.`, `§`, repères actifs).

| Rôle | Police | Usage |
| --- | --- | --- |
| Titres & corps | **Newsreader** | titres monumentaux, paragraphes, initiales éditoriales |
| Titres secondaires | **Playfair Display** | accroches, citations |
| Métadonnées, code, tampons | **JetBrains Mono** | `VOL. I`, `§ III`, planches de code, boutons |

Deux thèmes commutables via le bouton **`DIM`** (transition `0.35s ease`, persistée en `localStorage`) :

| Variable | Papier Archival | Mode DIM |
| --- | --- | --- |
| `--bg-paper` | `#EAE4D3` | `#181715` |
| `--bg-paper-elevated` | `#E2DBC8` | `#22201D` |
| `--ink-primary` | `#1C1B18` | `#E6DFD1` |
| `--ink-secondary` | `#57534A` | `#B5ADA0` |
| `--ink-muted` | `#7A7468` | `#857E72` |
| `--accent-crimson` | `#8C2D27` | `#C85A53` |
| `--rule-color` | `#C5BEAC` | `#34312C` |
| `--badge-done-bg` | `#2D5A43` | `#2D5A43` |

Le grain de papier est obtenu par un filtre SVG `feTurbulence` à `opacity: 0.03`, sans image externe. La règle graduée qui longe les chapitres est un SVG dessiné au trait par ScrollTrigger — elle sert de repère de lecture autant que d'ornement.

## 2. Architecture technique

| Couche | Technologie | Rôle |
| --- | --- | --- |
| Pages | SvelteKit 2 + Svelte 5 (runes) | routes statiques pré-rendues (`prerender = true`), 100 pages de leçon |
| Langage | TypeScript strict | types partagés entre contenu, composants et pont WASM |
| Animations | GSAP + ScrollTrigger | tracé des filets, planche épinglée, règle graduée, tampon d'encre |
| Son | Web Audio API | quatre ambiances procédurales, zéro fichier audio |
| Moteur | Rust + wasm-bindgen + serde_json | analyse déclarative du code, tris, mémoire, rangs |
| Persistance | `localStorage` | XP, leçons lues, exercices validés, tampons, thème, volume, piste |
| Hébergement | GitHub Pages | artefact statique via `actions/deploy-pages` |

**Aucune requête réseau applicative** : les seules ressources externes sont les polices Google Fonts (mises en cache par le navigateur). Le module WASM est servi depuis le dépôt lui-même.

### Le pont WASM (`src/lib/wasm/bridge.ts`)

- chargement **côté client uniquement** (`if (browser)`), URL construite avec `${base}/wasm/rust_engine.js` ;
- un **miroir JavaScript complet** de toutes les fonctions Rust prend le relais si le module n'a pas encore été compilé (développement local sans `wasm-pack`) — le site reste entièrement fonctionnel, exercices compris ;
- les échanges se font en **JSON** (`serde_json` côté Rust), typés côté TypeScript.

## 3. Arborescence

```text
code-forge/
├── .github/workflows/deploy.yml       # CI : wasm-pack + check + build + Pages
├── rust-engine/
│   ├── Cargo.toml                     # cdylib, wasm-bindgen, serde, serde_json
│   └── src/lib.rs                     # 4 fonctions exportées + moteur à règles
├── src/
│   ├── app.html                       # polices, favicon SVG, amorçage du thème
│   ├── app.css                        # design system Papier Archival / DIM
│   ├── lib/
│   │   ├── types/course.ts            # Lecon, LeconContenu, ReglesExercice, jalons mémoire
│   │   ├── data/
│   │   │   ├── curriculum.ts          # index maître : 10 tomes × 10 leçons, recherche
│   │   │   ├── lecons.ts              # chargement paresseux des tomes publiés
│   │   │   └── tomes/tome-01.ts … tome-10.ts   # le contenu, tome par tome
│   │   ├── audio/
│   │   │   ├── compositeur.ts         # génération stochastique du thème (pur, testable)
│   │   │   └── luth.ts                # corde pincée Karplus-Strong, cordes doubles
│   │   ├── stores/progress.ts         # XP, leçons lues, exercices validés
│   │   ├── stores/settings.ts         # thème, audio (OFF), volume, piste
│   │   ├── utils/statut.ts            # statut éditorial d'une leçon
│   │   ├── wasm/bridge.ts             # pont WASM + miroir JS de secours
│   │   └── components/
│   │       ├── Masthead.svelte              # en-tête, navigation, réglages
│   │       ├── AmbientAudioEngine.svelte    # les quatre ambiances
│   │       ├── ScrollyChapter.svelte        # récit + planche épinglée + règle
│   │       ├── MemorySchematic.svelte       # schéma Pile / Tas par jalon
│   │       ├── CliniqueCompilateur.svelte   # code fautif + sortie rustc + correction
│   │       ├── WasmForgeBench.svelte        # atelier d'exercice vérifié
│   │       ├── EditorialStampButton.svelte  # tampon de fin de leçon
│   │       └── AlgoBench.svelte             # tris pas à pas (tome VIII)
│   └── routes/
│       ├── +layout.svelte             # jauge de lecture, transitions, pied de page
│       ├── +layout.ts                 # prerender = true
│       ├── +page.svelte               # la Une : leçon vedette, tomes, progression
│       ├── sommaire/+page.svelte      # index des cent leçons, recherche instantanée
│       └── cours/[slug]/
│           ├── +page.svelte           # leçon : récit, clinique, atelier, navigation
│           └── +page.ts               # entries() → 100 routes pré-rendues
├── static/wasm/                       # sortie de wasm-pack (ignorée par Git)
├── package.json
├── svelte.config.js
├── vite.config.ts
└── tsconfig.json
```

## 4. Installation locale

Prérequis : **Node.js ≥ 20** et **npm**. Rust n'est nécessaire que pour compiler le moteur.

```bash
npm install
npm run dev
```

Le site est alors disponible sur <http://localhost:5173> (base path vide en développement). Sans module WASM compilé, le miroir JavaScript assure l'intégralité des fonctionnalités.

## 5. Compiler le moteur Rust WebAssembly

Prérequis : [Rust](https://rustup.rs/) et [wasm-pack](https://rustwasm.github.io/wasm-pack/).

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-pack          # ou : curl https://rustwasm.github.io/wasm-pack/installer/init.sh -sSf | sh
wasm-pack build rust-engine --target web --out-dir ../static/wasm
```

Le module `static/wasm/rust_engine.js` (+ `rust_engine_bg.wasm`) est alors chargé automatiquement par `src/lib/wasm/bridge.ts`, en local comme en production. Le dossier `static/wasm/` est ignoré par Git : l'artefact est reconstruit à chaque déploiement.

## 6. Commandes npm

```bash
npm run dev      # serveur de développement Vite
npm run build    # build statique complet (adapter-static → ./build)
npm run preview  # prévisualisation du build
npm run check    # svelte-kit sync + svelte-check (TypeScript strict)
npm test         # compositeur et synthèse du luth (node:test, sans navigateur)
```

Contrôle rapide du contenu après une modification des tomes :

```bash
NODE_ENV=production npm run build
ls build/cours | wc -l      # doit afficher 100
```

## 7. Déploiement GitHub Pages

1. Pousser le dépôt sur GitHub (branche `main`).
2. **Déjà fait sur ce dépôt** : *Settings → Pages → Source : « GitHub Actions »*. Sans cette activation, l'API Pages renvoie `404 Not Found` et le job `deploy` échoue (le build, lui, réussit). Variante automatisée : créer un secret `PAGES_TOKEN` (PAT avec le scope `repo`) — le workflow s'en sert alors pour créer le site au premier passage.
3. Le workflow `.github/workflows/deploy.yml` s'exécute à chaque `push` sur `main` et manuellement (`workflow_dispatch`) :
   - installation de Rust stable + cible `wasm32-unknown-unknown` + `wasm-pack` ;
   - `wasm-pack build rust-engine --target web --out-dir ../static/wasm --release` ;
   - Node 20, `npm ci`, `npm run check`, `NODE_ENV=production npm run build` ;
   - `actions/upload-pages-artifact@v3` puis `actions/deploy-pages@v4`.

Le site est publié sur `https://nuxsgit.github.io/code-forge/`. Tous les liens internes passent par `import { base } from '$app/paths'`, et `svelte.config.js` applique `paths.base = '/code-forge'` lorsque `NODE_ENV === 'production'` : la navigation, les assets et l'import WASM fonctionnent donc aussi bien à la racine qu'en sous-répertoire.

L'environnement `github-pages` est protégé : seule la branche `main` peut y déployer. Un `workflow_dispatch` lancé sur une branche de travail compile et vérifie tout, puis s'arrête à l'étape de publication.

## 8. Contenu pédagogique

### Les dix tomes

| Tome | Titre | Sous-titre | Leçons | XP |
| --- | --- | --- | --- | --- |
| I | Les Fondations & Le Métal | bits, outils, types et contrôle | 01–10 | 1400 |
| II | L'Ownership & Le Modèle Mémoire | la loi de la propriété | 11–20 | 1460 |
| III | Structurer la Donnée & Pattern Matching | modéliser le monde | 21–30 | — |
| IV | Gestion des Erreurs & Architecture Modulaire | échouer proprement, structurer grand | 31–40 | — |
| V | Collections Standards & Itérateurs | les données à l'échelle | 41–50 | — |
| VI | Généricité, Traits & Polymorphisme | écrire une fois, servir partout | 51–60 | — |
| VII | Lifetimes Avancées & Pointeurs Intelligents | durées de vie et propriété composée | 61–70 | — |
| VIII | Concurrence & Parallélisme Sans Peur | plusieurs fils, aucune course | 71–80 | — |
| IX | Programmation Asynchrone, Réseau & Systèmes | l'attente sans blocage | 81–90 | — |
| X | Bas Niveau, Unsafe, Macros & Maîtrise | descendre sous le langage | 91–100 | — |

Les tomes I et II sont rédigés ; chaque tome se referme sur une **épreuve** (mini-projet sans filet) qui vaut 250 XP.

### Anatomie d'une leçon publiée

Chaque leçon suit la même discipline éditoriale — le lecteur sait toujours où il met les pieds :

1. **Accroche et objectifs** — trois objectifs vérifiables, formulés au futur (« vous saurez prédire… »).
2. **Planche commentée** — le code complet de la leçon, numéroté, dont les lignes s'allument au fil du récit.
3. **Quatre sections `§ I` à `§ IV`** — trois paragraphes denses au maximum, puis le code, puis le geste. Aucune section ne dépasse ce format 30 / 70 : le texte installe le modèle mental, le code le prouve.
4. **Clinique du compilateur** — un code fautif réel, la sortie *verbatim* de `rustc` (ou la panique du binaire, clairement étiquetée comme telle), l'explication du refus et la correction.
5. **Atelier d'exercice** — code de départ incomplet, trois indices, critères affichés en direct, XP plein ou partiel.

Le **schéma Pile / Tas** accompagne les sections qui manipulent la mémoire : huit jalons, pilotés par `simuler_memoire_stack_heap` et rejoués par le récit.

### API du moteur

| Fonction | Entrées | Sortie JSON |
| --- | --- | --- |
| `analyser_code_apprenti` | `code`, `lecon_num`, `regles_json` | `{ valide, xp_gagne, titre, diagnostic, conseil, criteres[] }` |
| `simuler_tri_pas_a_pas` | `taille` (6–24), `algorithme` (`bubble`/`insertion`/`quick`) | tableau d'étapes `{ tableau, compares, echanges, tries, comparaisons_total, echanges_total, explication }` |
| `simuler_memoire_stack_heap` | `etape` (0–7) | `{ etape, titre, description, stack[], heap[], pointeurs[] }` |
| `calculer_rang_scribe` | `xp` | `{ rang, niveau, xp, xp_min_palier, xp_max_palier, pourcentage, prochain_rang, xp_restant }` |

### Contrat des règles d'exercice

Chaque leçon déclare ses exigences en données pures — le moteur Rust les interprète, il ne connaît aucun exercice en particulier :

```json
{
  "requis": ["String::from", "&str", ".len()"],
  "interdits": ["clone()", "unsafe"],
  "signature": "fn mesurer(texte: &str)",
  "min_lignes": 6,
  "verifier_delimiteurs": true,
  "xp": 130,
  "conseil": "Mesurez par emprunt : aucun clone n'est nécessaire."
}
```

| Critère | Vérification |
| --- | --- |
| code présent | au moins une ligne non vide |
| délimiteurs | `{}`, `()`, `[]` équilibrés, guillemets appariés |
| lignes utiles | seuil `min_lignes` |
| signature | présence exacte de la déclaration attendue |
| `requis` / `interdits` | identifiants cherchés en **mot entier**, ponctuation et littéraux (`0b`, `0x`, `.clone()`) en sous-chaîne |

Un exercice validé rapporte son XP plein. Un exercice incomplet rapporte `réussis × XP / total × 6/10`, plafonné à `XP − 1` : le travail partiel est reconnu, jamais confondu avec la réussite. Les critères restent affichés en clair — l'élève sait toujours ce qui manque.

## 9. Progression, réglages et accessibilité

- **Progression** (`code-forge-progress`) : XP, leçons lues, exercices validés, tampons, date de dernière visite. L'XP n'est jamais attribuée deux fois pour la même action.
- **Rangs** : Lecteur Apprenti (0), Typographe Junior (250), Rédacteur Technique (500), Maître d'Atelier (750), Architecte Émérite (1000 XP). Les tomes I et II rapportent à eux deux 2 860 XP : les rangs montent vite au début, puis la pente se mesure à l'effort.
- **Réglages** (`code-forge-settings`) : thème, volume et piste sont restaurés au chargement. **L'ambiance sonore démarre toujours coupée**, conformément aux politiques d'autoplay : c'est un clic explicite sur `SON : OFF` qui instancie l'`AudioContext`.
- **Cinq ambiances, toutes synthétisées** — aucun fichier audio dans le dépôt :
  | Piste | Caractère | Matière sonore |
  | --- | --- | --- |
  | `LUTH DE FORGE` | improvisé | corde pincée Karplus-Strong, compositeur stochastique, thème retiré au sort |
  | `SCRIPTORIUM` | contemplatif | luth dorien, quinte Ré2 `73.42 Hz` / La2 `110 Hz`, bruit brun de papier |
  | `FÊTE AU CHÂTEAU` | festif, 6/8 | tabor, tambourin, vielle en pédale, mélodie dorienne à danser |
  | `FORÊT DE FANTASIE` | fantasy | nappe de cuivres doux, harpe en arpèges, cloches cristallines, vent |
  | `DONJON` | dark fantasy | bourdon très grave frotté d'une seconde mineure, battements, cloches de pierre |
- **Accessibilité** : contrastes conformes sur les deux thèmes, navigation clavier complète, `aria-live` sur les retours du banc d'essai, animations neutralisées lorsque `prefers-reduced-motion: reduce` est actif, aucune information portée par la seule couleur.

## 10. Choix techniques notables

- **SSG strict** : `prerender = true`, `entries()` énumère les cent slugs du curriculum ; le build produit `index.html`, `sommaire.html`, `404.html` et cent pages de leçon. Les leçons non encore rédigées sont pré-rendues elles aussi, avec leur avis « notice en préparation » — aucune route morte, aucun 404 interne.
- **Base path dynamique** : `$app/paths` partout, y compris pour l'import dynamique du module WASM (`import(/* @vite-ignore */ `${base}/wasm/rust_engine.js`)`).
- **Aucune dépendance à un état serveur** : les stores Svelte sont initialisés depuis `localStorage` uniquement lorsque `browser` est vrai, ce qui évite toute divergence d'hydratation.
- **Moteur déclaratif** : ajouter une leçon ne demande aucune ligne de Rust ; seules les règles de l'exercice changent. Le miroir JavaScript implémente exactement le même contrat, ce qui permet de tester la pédagogie sans chaîne de compilation Rust.
- **Audio procédural** : un séquenceur à pas, des oscillateurs accordés en quintes (Ré2 `73.42 Hz`), un filtre passe-bas, une gamme dorienne jouée en marche aléatoire douce, du bruit brun en bande passante — un graphe Web Audio de quelques nœuds, coupé par défaut.
- **Luth génératif** : le module `audio/luth.ts` fabrique chaque corde échantillon par échantillon (Karplus-Strong : excitation de bruit filtré, peigne de position du plectre, ligne à retard amortie, accord exact par rééchantillonnage — mesuré à moins d'un centième de demi-ton), puis la joue en cordes doubles désaccordées de trois cents. Le module `audio/compositeur.ts` écrit la musique : mode tiré au sort, chaîne de Markov sur les degrés, contour de phrase, cadence obligée sur la tonique, mordants, basses de bourdon et percussions. Une graine suffit à rejouer un thème à l'identique — c'est ce qui rend l'ensemble testable hors navigateur.
- **Aucun fichier binaire dans le dépôt** : polices via Google Fonts, favicon SVG inline, WASM reconstruit en CI.

## 11. État du projet

| Étape | Périmètre | État |
| --- | --- | --- |
| Phase 1 | direction artistique, moteur, quatre chapitres pilotes, CI Pages | livrée |
| Phase 2 — Étape 1 | architecture du curriculum, moteur déclaratif, **tomes I et II (20 leçons)** | livrée |
| Phase 2 — Étape 1 bis | **luth génératif** (Karplus-Strong + compositeur stochastique), CI en trois jobs, 25 tests automatisés | livrée |
| Phase 2 — Étape 2 | tomes III à VI (leçons 21–60) | à venir |
| Phase 2 — Étape 3 | tomes VII à X (leçons 61–100) et chef-d'œuvre final | à venir |

---

**Licence** : MIT pour le code. Le contenu éditorial est publié librement, sans compte ni paywall.
