import { browser } from '$app/environment';
import { base } from '$app/paths';
import type {
  CritereResultat,
  EtatMemoire,
  EtapeTri,
  ReglesExercice,
  ResultatAnalyse,
  ResultatRang
} from '$lib/types/course';

/**
 * Pont vers le moteur Rust WebAssembly.
 *
 * Le module est chargé dynamiquement depuis `${base}/wasm/rust_engine.js`
 * uniquement côté client (`if (browser)`), ce qui garantit la compatibilité
 * GitHub Pages (base path `/code-forge` en production, racine en local).
 *
 * Si le module WASM n'est pas encore compilé (développement sans
 * `wasm-pack build`), un repli JavaScript pur — miroir exact des quatre
 * fonctions Rust — prend le relais pour que le site reste entièrement
 * fonctionnel.
 */

interface ModuleWasm {
  default: (input?: unknown) => Promise<unknown>;
  analyser_code_apprenti: (code: string, leconNum: number, reglesJson: string) => string;
  simuler_tri_pas_a_pas: (taille: number, algorithme: string) => string;
  simuler_memoire_stack_heap: (etape: number) => string;
  calculer_rang_scribe: (xp: number) => string;
}

let promesseWasm: Promise<ModuleWasm | null> | null = null;

async function chargerWasm(): Promise<ModuleWasm | null> {
  if (!browser) return null;
  if (promesseWasm) return promesseWasm;
  promesseWasm = (async () => {
    try {
      const url = `${base}/wasm/rust_engine.js`;
      const moduleWasm = (await import(/* @vite-ignore */ url)) as ModuleWasm;
      await moduleWasm.default();
      return moduleWasm;
    } catch {
      return null;
    }
  })();
  return promesseWasm;
}

/** Indique si le moteur Rust WASM est réellement chargé (false = repli JS). */
export async function wasmDisponible(): Promise<boolean> {
  return (await chargerWasm()) !== null;
}

// ---------------------------------------------------------------------------
// API publique (WASM d'abord, repli JS ensuite)
// ---------------------------------------------------------------------------

export async function analyserCode(
  code: string,
  leconNum: number,
  regles: ReglesExercice
): Promise<ResultatAnalyse> {
  const wasm = await chargerWasm();
  if (wasm) {
    try {
      return JSON.parse(
        wasm.analyser_code_apprenti(code, leconNum, JSON.stringify(regles))
      ) as ResultatAnalyse;
    } catch {
      // Repli silencieux vers le miroir JavaScript.
    }
  }
  return analyserCodeJs(code, leconNum, regles);
}

export async function simulerTri(
  taille: number,
  algorithme: string
): Promise<EtapeTri[]> {
  const wasm = await chargerWasm();
  if (wasm) {
    try {
      return JSON.parse(wasm.simuler_tri_pas_a_pas(taille, algorithme)) as EtapeTri[];
    } catch {
      // Repli silencieux.
    }
  }
  return simulerTriJs(taille, algorithme);
}

export async function simulerMemoire(etape: number): Promise<EtatMemoire> {
  const wasm = await chargerWasm();
  if (wasm) {
    try {
      return JSON.parse(wasm.simuler_memoire_stack_heap(etape)) as EtatMemoire;
    } catch {
      // Repli silencieux.
    }
  }
  return simulerMemoireJs(etape);
}

export async function calculerRang(xp: number): Promise<ResultatRang> {
  const wasm = await chargerWasm();
  if (wasm) {
    try {
      return JSON.parse(wasm.calculer_rang_scribe(xp)) as ResultatRang;
    } catch {
      // Repli silencieux.
    }
  }
  return calculerRangLocal(xp);
}

/**
 * Calcul synchrone du rang (miroir exact de `calculer_rang_scribe`).
 * Utilisé pour le rendu immédiat de l'en-tête sans attendre le WASM.
 */
export function calculerRangLocal(xp: number): ResultatRang {
  const paliers: Array<[number, string]> = [
    [0, 'Lecteur Apprenti'],
    [250, 'Typographe Junior'],
    [500, 'Rédacteur Technique'],
    [750, "Maître d'Atelier"],
    [1000, 'Architecte Émérite']
  ];
  let idx = 0;
  paliers.forEach(([seuil], i) => {
    if (xp >= seuil) idx = i;
  });
  const min = paliers[idx][0];
  const rang = paliers[idx][1];
  const estMax = idx + 1 >= paliers.length;
  const max = estMax ? xp : paliers[idx + 1][0];
  const prochain = estMax ? 'Rang maximal atteint' : paliers[idx + 1][1];
  const pourcentage = estMax
    ? 100
    : Math.min(100, Math.max(0, ((xp - min) / (max - min)) * 100));
  return {
    rang,
    niveau: idx + 1,
    xp,
    xp_min_palier: min,
    xp_max_palier: max,
    pourcentage,
    prochain_rang: prochain,
    xp_restant: estMax ? 0 : max - xp
  };
}

// ---------------------------------------------------------------------------
// Miroir JavaScript des quatre fonctions Rust (repli de développement)
// ---------------------------------------------------------------------------

function compterCaractere(code: string, c: string): number {
  return code.split(c).length - 1;
}

/** Présence d'un mot entier (délimité par des caractères non alphanumériques). */
function contientMotEntier(code: string, mot: string): boolean {
  const motif = new RegExp(`(^|[^A-Za-z0-9_])${echapper(mot)}($|[^A-Za-z0-9_])`);
  return motif.test(code);
}

function echapper(motif: string): string {
  return motif.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Miroir exact de `contient_motif` côté Rust. */
function contientMotif(code: string, motif: string): boolean {
  if (motif.length === 0) return true;
  const alphanumerique = /^[A-Za-z0-9_]+$/.test(motif);
  // Un motif qui commence par un chiffre désigne un fragment de littéral.
  const commenceParChiffre = /^[0-9]/.test(motif);
  return alphanumerique && !commenceParChiffre ? contientMotEntier(code, motif) : code.includes(motif);
}

function normaliserEspaces(texte: string): string {
  return texte.split(/\s+/).filter((partie) => partie.length > 0).join(' ');
}

/** Miroir de `equilibre_delimiteurs` : renvoie un message d'erreur ou null. */
function equilibreDelimiteurs(code: string): string | null {
  const paires: Array<[string, string]> = [
    ['{', '}'],
    ['(', ')'],
    ['[', ']']
  ];
  for (const [ouvrant, fermant] of paires) {
    const ouverts = compterCaractere(code, ouvrant);
    const fermes = compterCaractere(code, fermant);
    if (ouverts !== fermes) {
      return `délimiteurs ${ouvrant} / ${fermant} déséquilibrés (${ouverts} contre ${fermes})`;
    }
  }
  if (compterCaractere(code, '"') % 2 !== 0) {
    return 'chaîne de caractères ouverte sans guillemet fermant';
  }
  return null;
}

function titreErreurRegles(message: string): ResultatAnalyse {
  return {
    valide: false,
    xp_gagne: 0,
    titre: 'Règles illisibles',
    diagnostic: message,
    conseil: "Vérifiez la définition des règles de cet exercice.",
    criteres: [{ ok: false, libelle: message }]
  };
}

/** Miroir JavaScript de `analyser_code_apprenti` (moteur de règles). */
function analyserCodeJs(
  code: string,
  leconNum: number,
  regles: ReglesExercice
): ResultatAnalyse {
  if (!regles || !Array.isArray(regles.requis) || !Array.isArray(regles.interdits)) {
    return titreErreurRegles('Leçon sans règles exploitables.');
  }

  const criteres: CritereResultat[] = [];
  let syntaxeOk = true;

  const lignesUtiles = code.split('\n').filter((ligne) => ligne.trim().length > 0).length;
  const nonVide = code.trim().length > 0;
  criteres.push({
    ok: nonVide,
    libelle: nonVide
      ? `code présent (${lignesUtiles} ligne(s) utile(s))`
      : 'le code est vide : écrivez au moins une instruction'
  });
  if (!nonVide) syntaxeOk = false;

  if (regles.verifier_delimiteurs && nonVide) {
    const erreur = equilibreDelimiteurs(code);
    if (erreur === null) {
      criteres.push({
        ok: true,
        libelle: 'délimiteurs équilibrés ({} () []) et chaînes fermées'
      });
    } else {
      syntaxeOk = false;
      criteres.push({ ok: false, libelle: erreur });
    }
  }

  if (regles.min_lignes > 1) {
    const assez = lignesUtiles >= regles.min_lignes;
    criteres.push({
      ok: assez,
      libelle: assez
        ? `au moins ${regles.min_lignes} ligne(s) de code`
        : `${lignesUtiles} ligne(s) utile(s) sur ${regles.min_lignes} attendue(s)`
    });
  }

  if (regles.signature.trim().length > 0) {
    const attendu = normaliserEspaces(regles.signature);
    const present = normaliserEspaces(code).includes(attendu);
    criteres.push({
      ok: present,
      libelle: present
        ? `signature attendue « ${regles.signature} »`
        : `signature manquante : « ${regles.signature} »`
    });
  }

  for (const motif of regles.requis) {
    const present = contientMotif(code, motif);
    criteres.push({
      ok: present,
      libelle: present ? `« ${motif} » présent` : `« ${motif} » attendu`
    });
  }

  for (const motif of regles.interdits) {
    const present = contientMotif(code, motif);
    criteres.push({
      ok: !present,
      libelle: present
        ? `« ${motif} » est interdit dans cette leçon`
        : `aucun recours à « ${motif} »`
    });
  }

  const reussis = criteres.filter((critere) => critere.ok).length;
  const total = Math.max(1, criteres.length);
  const valide = syntaxeOk && reussis === criteres.length && criteres.length > 0;

  const xpReference = regles.xp === 0 ? 100 : regles.xp;
  const xpGagne = valide
    ? xpReference
    : Math.min(
        xpReference - 1,
        Math.floor((reussis * xpReference * 6) / (total * 10))
      );

  const titre = valide
    ? `Leçon ${String(leconNum).padStart(2, '0')} validée par le moteur Rust`
    : !syntaxeOk
      ? 'Syntaxe à corriger'
      : `Leçon ${String(leconNum).padStart(2, '0')} — ${reussis}/${total} critères satisfaits`;

  const diagnostic = criteres
    .map((critere) => `${critere.ok ? '✓' : '✗'} ${critere.libelle}`)
    .join(' · ');

  const conseil = valide
    ? 'Tous les critères sont satisfaits : estampillez la leçon pour consolider votre XP.'
    : regles.conseil.trim().length > 0
      ? regles.conseil
      : 'Reprenez les critères marqués ✗ un par un, puis validez à nouveau.';

  return { valide, xp_gagne: xpGagne, titre, diagnostic, conseil, criteres };
}

function genererTableau(taille: number): number[] {
  const n = Math.min(24, Math.max(6, taille));
  // LCG déterministe identique au Rust (BigInt pour les 64 bits).
  // Littéraux BigInt : les constantes dépassent 2^53, une conversion via Number
  // perdrait des bits et casserait la correspondance exacte avec le moteur Rust.
  let etat = 42n + BigInt(n) * 7919n;
  const masque = (1n << 64n) - 1n;
  const tableau: number[] = [];
  for (let i = 0; i < n; i += 1) {
    etat = (etat * 6364136223846793005n + 1442695040888963407n) & masque;
    tableau.push(Number((etat >> 33n) % 99n) + 1);
  }
  return tableau;
}

function simulerTriJs(taille: number, algorithme: string): EtapeTri[] {
  const tableau = genererTableau(taille);
  const etapes: EtapeTri[] = [];
  let comps = 0;
  let swaps = 0;
  const pousser = (
    compares: number[],
    echanges: number[],
    tries: boolean,
    explication: string
  ): void => {
    if (compares.length > 0) comps += 1;
    if (echanges.length > 0) swaps += 1;
    etapes.push({
      tableau: [...tableau],
      compares,
      echanges,
      tries,
      comparaisons_total: comps,
      echanges_total: swaps,
      explication
    });
  };

  pousser([], [], false, 'Tableau initial généré par le moteur Rust (LCG déterministe).');

  if (algorithme === 'insertion') {
    for (let i = 1; i < tableau.length; i += 1) {
      let j = i;
      while (j > 0 && tableau[j - 1] > tableau[j]) {
        const a = tableau[j - 1];
        const b = tableau[j];
        [tableau[j - 1], tableau[j]] = [tableau[j], tableau[j - 1]];
        pousser(
          [j - 1, j],
          [j - 1, j],
          false,
          `Insertion : ${a} > ${b} — ${b} glisse vers la gauche.`
        );
        j -= 1;
      }
      if (j > 0) {
        pousser(
          [j - 1, j],
          [],
          false,
          `Insertion : ${tableau[j - 1]} ≤ ${tableau[j]} — ${tableau[j]} reste en place.`
        );
      }
    }
  } else if (algorithme === 'quick') {
    const partition = (lo: number, hi: number): number => {
      const pivot = tableau[hi];
      let i = lo;
      for (let j = lo; j < hi; j += 1) {
        const v = tableau[j];
        if (v <= pivot) {
          if (i !== j) {
            [tableau[i], tableau[j]] = [tableau[j], tableau[i]];
            pousser(
              [j, hi],
              [i, j],
              false,
              `QuickSort : ${v} ≤ pivot ${pivot} — échange des positions ${i} et ${j}.`
            );
          } else {
            pousser(
              [j, hi],
              [],
              false,
              `QuickSort : ${v} ≤ pivot ${pivot} — déjà en place.`
            );
          }
          i += 1;
        } else {
          pousser(
            [j, hi],
            [],
            false,
            `QuickSort : ${v} > pivot ${pivot} — on le laisse à droite.`
          );
        }
      }
      if (i !== hi) {
        [tableau[i], tableau[hi]] = [tableau[hi], tableau[i]];
        pousser(
          [i, hi],
          [i, hi],
          false,
          `QuickSort : pivot ${pivot} prend sa place définitive en position ${i}.`
        );
      } else {
        pousser(
          [i, hi],
          [],
          false,
          `QuickSort : pivot ${pivot} déjà en place en position ${i}.`
        );
      }
      return i;
    };
    const quickSort = (lo: number, hi: number): void => {
      if (lo < hi) {
        const p = partition(lo, hi);
        if (p > lo) quickSort(lo, p - 1);
        if (p < hi) quickSort(p + 1, hi);
      }
    };
    if (tableau.length > 1) quickSort(0, tableau.length - 1);
  } else {
    // Tri à bulles par défaut.
    const n = tableau.length;
    for (let i = 0; i < n; i += 1) {
      let echangeFait = false;
      for (let j = 0; j < n - i - 1; j += 1) {
        const a = tableau[j];
        const b = tableau[j + 1];
        if (a > b) {
          [tableau[j], tableau[j + 1]] = [tableau[j + 1], tableau[j]];
          echangeFait = true;
          pousser(
            [j, j + 1],
            [j, j + 1],
            false,
            `Bulles : ${a} > ${b} — échange des positions ${j} et ${j + 1}.`
          );
        } else {
          pousser(
            [j, j + 1],
            [],
            false,
            `Bulles : ${a} ≤ ${b} — ordre correct, on continue.`
          );
        }
      }
      if (!echangeFait) break;
    }
  }

  pousser([], [], true, 'Tri terminé : le tableau est ordonné.');
  return etapes;
}

function simulerMemoireJs(etape: number): EtatMemoire {
  const bloc = (
    nom: string,
    adresse: string,
    taille_octets: number,
    type: string,
    valeur: string
  ) => ({ nom, adresse, taille_octets, type, valeur });
  switch (etape) {
    case 1:
      return {
        etape: 1,
        titre: 'Une variable sur la Pile',
        description:
          'let x: i32 = 42; — x vit sur la Stack, à adresse fixe connue à la compilation.',
        stack: [bloc('x', '0x7ff0_fff8', 4, 'i32', '42')],
        heap: [],
        pointeurs: []
      };
    case 2:
      return {
        etape: 2,
        titre: 'Deux variables empilées',
        description:
          'let y: i32 = 7; — la Stack grandit vers le bas : y est empilé au-dessus de x.',
        stack: [
          bloc('y', '0x7ff0_fff0', 4, 'i32', '7'),
          bloc('x', '0x7ff0_fff8', 4, 'i32', '42')
        ],
        heap: [],
        pointeurs: []
      };
    case 3:
      return {
        etape: 3,
        titre: 'Une chaîne : pointeur sur la Pile, données sur le Tas',
        description:
          'let s = String::from("forge"); — s ne contient que trois mots (ptr, len, cap) sur la Stack ; les 5 lettres vivent sur le Heap.',
        stack: [
          bloc('s', '0x7ff0_ffd8', 24, 'String (ptr, len, cap)', 'ptr → 0x55a0_1000 · len 5 · cap 5'),
          bloc('y', '0x7ff0_fff0', 4, 'i32', '7'),
          bloc('x', '0x7ff0_fff8', 4, 'i32', '42')
        ],
        heap: [bloc('forge', '0x55a0_1000', 5, '[u8]', '« f o r g e »')],
        pointeurs: [{ de: 's', vers: '0x55a0_1000' }]
      };
    case 4:
      return {
        etape: 4,
        titre: 'Un vecteur : 16 octets contigus sur le Tas',
        description:
          'let v = vec![1, 2, 3, 4]; — v est un triplet (ptr, len, cap) sur la Stack ; les 4 entiers occupent 16 octets contigus sur le Heap.',
        stack: [
          bloc('v', '0x7ff0_ffb8', 24, 'Vec<i32> (ptr, len, cap)', 'ptr → 0x55a0_1020 · len 4 · cap 4'),
          bloc('s', '0x7ff0_ffd8', 24, 'String (ptr, len, cap)', 'ptr → 0x55a0_1000 · len 5 · cap 5'),
          bloc('y', '0x7ff0_fff0', 4, 'i32', '7'),
          bloc('x', '0x7ff0_fff8', 4, 'i32', '42')
        ],
        heap: [
          bloc('v', '0x55a0_1020', 16, '[i32] × 4', '[1, 2, 3, 4]'),
          bloc('forge', '0x55a0_1000', 5, '[u8]', '« f o r g e »')
        ],
        pointeurs: [
          { de: 'v', vers: '0x55a0_1020' },
          { de: 's', vers: '0x55a0_1000' }
        ]
      };
    case 5:
      return {
        etape: 5,
        titre: 'Un emprunt : un pointeur vers la Pile',
        description:
          'let r = &x; — r est un pointeur de 8 octets sur la Stack qui désigne x. Aucune copie : on emprunte, on ne possède pas.',
        stack: [
          bloc('r', '0x7ff0_ffb0', 8, '&i32', '→ 0x7ff0_fff8 (x)'),
          bloc('v', '0x7ff0_ffb8', 24, 'Vec<i32> (ptr, len, cap)', 'ptr → 0x55a0_1020 · len 4 · cap 4'),
          bloc('s', '0x7ff0_ffd8', 24, 'String (ptr, len, cap)', 'ptr → 0x55a0_1000 · len 5 · cap 5'),
          bloc('y', '0x7ff0_fff0', 4, 'i32', '7'),
          bloc('x', '0x7ff0_fff8', 4, 'i32', '42')
        ],
        heap: [
          bloc('v', '0x55a0_1020', 16, '[i32] × 4', '[1, 2, 3, 4]'),
          bloc('forge', '0x55a0_1000', 5, '[u8]', '« f o r g e »')
        ],
        pointeurs: [
          { de: 'r', vers: 'x @ 0x7ff0_fff8' },
          { de: 'v', vers: '0x55a0_1020' },
          { de: 's', vers: '0x55a0_1000' }
        ]
      };
    case 6:
      return {
        etape: 6,
        titre: 'Fin du bloc : tout est dépilé',
        description:
          'Fin du bloc : la Stack est dépilée, le Heap est libéré par le compteur de références. La mémoire est rendue au système.',
        stack: [],
        heap: [],
        pointeurs: []
      };
    case 7:
      return {
        etape: 7,
        titre: 'Un tableau : quatre cases contiguës',
        description:
          'let t = [10, 20, 30, 40]; — les 4 entiers se suivent sans trou : t[1] est exactement 4 octets après t[0]. Le processeur adore cette contiguïté.',
        stack: [bloc('t', '0x7ff0_ffc0', 24, '[i32; 4]', 'ptr → 0x55a0_1040 · len 4')],
        heap: [
          bloc(
            't[0..4]',
            '0x55a0_1040',
            16,
            '4 × i32 contigus',
            '0x55a0_1040: 10 · 0x55a0_1044: 20 · 0x55a0_1048: 30 · 0x55a0_104c: 40'
          )
        ],
        pointeurs: [{ de: 't', vers: '0x55a0_1040' }]
      };
    default:
      return {
        etape: 0,
        titre: 'Programme démarré',
        description: "Aucune variable n'est encore allouée : la Stack est vide, le Heap attend.",
        stack: [],
        heap: [],
        pointeurs: []
      };
  }
}
