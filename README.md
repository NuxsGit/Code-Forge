# F. Forge — Le Guide du Programmeur

**`code-forge`** est une publication éducative interactive, **100 % gratuite et 100 % statique** : aucun backend, aucune base de données, aucun compte utilisateur. L'ensemble du site est pré-rendu par **SvelteKit** et servi par **GitHub Pages**, tandis que la logique pédagogique (analyse de code, simulations d'algorithmes, schémas mémoire, rangs) est exécutée par un **moteur Rust compilé en WebAssembly**.

> VOL. I § TOME DES FONDATIONS — quatre chapitres, un parcours :
> Variables & mémoire (Stack / Heap), logique booléenne & boucles, tableaux & références, algorithmes de tri & complexité.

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

---

## 1. Direction artistique

L'interface reprend le langage visuel d'une **revue éditoriale imprimée sur papier vélin** : filets de `1px`, hiérarchie typographique stricte, métadonnées en petites capitales monospace, rouge carmin employé avec parcimonie (monogramme `F.`, `§`, repères actifs).

| Rôle | Police | Usage |
| --- | --- | --- |
| Titres & corps | **Newsreader** | titres monumentaux, paragraphes, initiales éditoriales |
| Titres secondaires | **Playfair Display** | accroches, citations |
| Métadonnées, code, tampons | **JetBrains Mono** | `VOL. I`, `CHAP. I`, planches de code, boutons |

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

Le grain de papier est obtenu par un filtre SVG `feTurbulence` à `opacity: 0.03`, sans image externe.

## 2. Architecture technique

| Couche | Technologie | Rôle |
| --- | --- | --- |
| Pages | SvelteKit 2 + Svelte 5 (runes) | routes statiques pré-rendues (`prerender = true`) |
| Langage | TypeScript strict | types partagés entre composants et pont WASM |
| Animations | GSAP + ScrollTrigger | tracé des filets, scrollytelling épinglé, tampon d'encre |
| Son | Web Audio API | bourdon, luth dorien, bruit de papier — zéro fichier audio |
| Moteur | Rust + wasm-bindgen + serde_json | validation de code, tris pas à pas, mémoire, rangs |
| Persistance | `localStorage` | XP, chapitres lus, exercices validés, thème, volume |
| Hébergement | GitHub Pages | artefact statique via `actions/deploy-pages` |

**Aucune requête réseau applicative** : les seules ressources externes sont les polices Google Fonts (mises en cache par le navigateur). Le module WASM est servi depuis le dépôt lui-même.

### Le pont WASM (`src/lib/wasm/bridge.ts`)

- chargement **côté client uniquement** (`if (browser)`), url construite avec `${base}/wasm/rust_engine.js` ;
- un **miroir JavaScript complet** des quatre fonctions Rust prend le relais si le module n'a pas encore été compilé (développement local sans `wasm-pack`) — le site reste entièrement fonctionnel, y compris les tris et les schémas mémoire ;
- les échanges se font en **JSON** (`serde_json` côté Rust), typés côté TypeScript.

## 3. Arborescence

```text
code-forge/
├── .github/workflows/deploy.yml     # CI : wasm-pack + build SvelteKit + Pages
├── rust-engine/
│   ├── Cargo.toml                   # cdylib, wasm-bindgen, serde, serde_json
│   └── src/lib.rs                   # 4 fonctions exportées (#[wasm_bindgen])
├── src/
│   ├── app.html                     # polices, favicon SVG, amorçage du thème
│   ├── app.css                      # design system Papier Archival / DIM
│   ├── lib/
│   │   ├── types/course.ts          # types stricts (chapitres, étapes, retours WASM)
│   │   ├── stores/progress.ts       # XP, chapitres lus, exercices validés
│   │   ├── stores/settings.ts       # thème + audio (OFF au chargement) + volume
│   │   ├── wasm/bridge.ts           # pont WASM + miroir JS de secours
│   │   ├── data/courses.ts          # contenu éditorial des 4 chapitres
│   │   └── components/
│   │       ├── Masthead.svelte
│   │       ├── AmbientAudioEngine.svelte
│   │       ├── ScrollyChapter.svelte
│   │       ├── MemorySchematic.svelte
│   │       ├── WasmForgeBench.svelte
│   │       ├── AlgoBench.svelte
│   │       └── EditorialStampButton.svelte
│   └── routes/
│       ├── +layout.svelte           # jauge de lecture 2px, transitions, pied de page
│       ├── +layout.ts               # prerender = true
│       ├── +page.svelte             # la Une asymétrique 62 % / 38 %
│       └── cours/[slug]/
│           ├── +page.svelte         # chapitre : scrollytelling + bancs d'essai
│           └── +page.ts             # entries() → 4 routes pré-rendues
├── static/wasm/                     # sortie de wasm-pack (ignorée par Git)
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
```

## 7. Déploiement GitHub Pages

1. Pousser le dépôt sur GitHub (branche `main`).
2. **Une seule fois** : dans **Settings → Pages**, choisir la source **GitHub Actions**. Sans cette activation, l'API Pages renvoie `404 Not Found` et le job `deploy` échoue (le build, lui, réussit). Variante automatisée : créer un secret `PAGES_TOKEN` (PAT avec le scope `repo`) — le workflow s'en sert alors pour créer le site Pages au premier passage.
3. Le workflow `.github/workflows/deploy.yml` s'exécute à chaque `push` sur `main` :
   - installation de Rust stable + cible `wasm32-unknown-unknown` + `wasm-pack` ;
   - `wasm-pack build rust-engine --target web --out-dir ../static/wasm --release` ;
   - Node 20, `npm ci`, `npm run check`, `NODE_ENV=production npm run build` ;
   - `actions/upload-pages-artifact@v3` puis `actions/deploy-pages@v4`.

Le site est publié sur `https://<utilisateur>.github.io/code-forge/`. Tous les liens internes passent par `import { base } from '$app/paths'`, et `svelte.config.js` applique `paths.base = '/code-forge'` lorsque `NODE_ENV === 'production'` : la navigation, les assets et l'import WASM fonctionnent donc aussi bien à la racine qu'en sous-répertoire.

## 8. Contenu pédagogique

| # | Slug | Titre | Thème | Exercice |
| --- | --- | --- | --- | --- |
| I | `fondations-memoire` | Variables, Types & Mémoire | Stack & Heap | `chap1-vars` |
| II | `runes-logique` | Logique Booléenne & Boucles | Contrôle de flux | `chap2-loop` |
| III | `atelier-structures` | Tableaux, Slices & Références | Mémoire contiguë | `chap3-array` |
| IV | `forge-algorithmes` | Algorithmes de Tri & Complexité | Notation Big-O | `chap4-algo` |

Chaque chapitre comporte :

- quatre sections de scrollytelling (`§ I` à `§ IV`) avec planche de code épinglée et lignes surlignées synchronisées ;
- un schéma mémoire Stack / Heap piloté par `simuler_memoire_stack_heap` ;
- un banc d'essai de code validé en temps réel par `analyser_code_apprenti` ;
- une estampille de fin de chapitre (`+250 XP`, une seule fois) ;
- pour le chapitre IV, le simulateur `<AlgoBench />` (tri à bulles, insertion, QuickSort) alimenté par `simuler_tri_pas_a_pas`.

### API du moteur Rust

| Fonction | Entrées | Sortie JSON |
| --- | --- | --- |
| `analyser_code_apprenti` | `code`, `exercice_id` | `{ valide, xp_gagne, titre, diagnostic, conseil }` |
| `simuler_tri_pas_a_pas` | `taille` (6–24), `algorithme` (`bubble`/`insertion`/`quick`) | tableau d'étapes `{ tableau, compares, echanges, tries, comparaisons_total, echanges_total, explication }` |
| `simuler_memoire_stack_heap` | `etape` (0–7) | `{ etape, titre, description, stack[], heap[], pointeurs[] }` |
| `calculer_rang_scribe` | `xp` | `{ rang, niveau, xp, xp_min_palier, xp_max_palier, pourcentage, prochain_rang, xp_restant }` |

Les tableaux du simulateur de tri sont générés par un **LCG déterministe** (constantes MMIX, graine `42 + n × 7919`) : les mêmes entrées produisent exactement les mêmes étapes, côté Rust comme côté miroir JavaScript.

## 9. Progression, réglages et accessibilité

- **Progression** (`code-forge-progress`) : XP, chapitres lus, exercices validés, date de dernière visite. L'XP n'est jamais attribuée deux fois pour la même action.
- **Réglages** (`code-forge-settings`) : thème et volume sont restaurés au chargement. **L'ambiance sonore démarre toujours coupée**, conformément aux politiques d'autoplay des navigateurs : c'est un clic explicite sur `SON : OFF` qui instancie l'`AudioContext`.
- **Rangs** : Lecteur Apprenti (0), Typographe Junior (250), Rédacteur Technique (500), Maître d'Atelier (750), Architecte Émérite (1000 XP). Le Tome I rapporte jusqu'à 1400 XP : les quatre estampilles (4 × 250) et les quatre exercices validés (4 × 100).
- **Accessibilité** : contrastes conformes sur les deux thèmes, navigation clavier, `aria-live` sur les retours du banc d'essai, animations neutralisées lorsque `prefers-reduced-motion: reduce` est actif, aucune information portée par la seule couleur.

## 10. Choix techniques notables

- **SSG strict** : `prerender = true`, `entries()` énumère les quatre slugs ; le build produit `index.html`, `404.html` et les quatre pages de chapitre.
- **Base path dynamique** : `$app/paths` partout, y compris pour l'import dynamique du module WASM (`import(/* @vite-ignore */ `${base}/wasm/rust_engine.js`)`).
- **Aucune dépendance à un état serveur** : les stores Svelte sont initialisés depuis `localStorage` uniquement lorsque `browser` est vrai, ce qui évite toute divergence d'hydratation.
- **Audio procédural** : deux oscillateurs accordés en quinte (Ré2 `73.42 Hz`, La2 `110 Hz`) filtrés en passe-bas `220 Hz`, gamme de Ré dorien jouée par un séquenceur à marche aléatoire douce, bruit brun en passe-bande — le tout dans un graphe Web Audio de quelques nœuds.
- **Aucun fichier binaire dans le dépôt** : polices via Google Fonts, favicon SVG inline, WASM reconstruit en CI.

---

**Licence** : MIT pour le code. Le contenu éditorial est publié librement, sans compte ni paywall.
