import { browser } from '$app/environment';
import { base } from '$app/paths';
import type {
  EtatMemoire,
  EtapeTri,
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
  analyser_code_apprenti: (code: string, exerciceId: string) => string;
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
  exerciceId: string
): Promise<ResultatAnalyse> {
  const wasm = await chargerWasm();
  if (wasm) {
    try {
      return JSON.parse(wasm.analyser_code_apprenti(code, exerciceId)) as ResultatAnalyse;
    } catch {
      // Repli silencieux vers le miroir JavaScript.
    }
  }
  return analyserCodeJs(code, exerciceId);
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
    [750, 'Rédacteur Technique'],
    [1500, "Maître d'Atelier"],
    [2500, 'Architecte Émérite']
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

function compter(code: string, c: string): number {
  return code.split(c).length - 1;
}

function syntaxeDeBase(code: string): { ok: boolean; message: string } {
  if (code.trim().length === 0) {
    return { ok: false, message: "Le code est vide : écrivez au moins une instruction." };
  }
  const ao = compter(code, '{');
  const af = compter(code, '}');
  if (ao !== af) {
    return {
      ok: false,
      message: `Accolades déséquilibrées : ${ao} ouvrante(s) contre ${af} fermante(s).`
    };
  }
  const po = compter(code, '(');
  const pf = compter(code, ')');
  if (po !== pf) {
    return {
      ok: false,
      message: `Parenthèses déséquilibrées : ${po} ouvrante(s) contre ${pf} fermante(s).`
    };
  }
  const co = compter(code, '[');
  const cf = compter(code, ']');
  if (co !== cf) {
    return {
      ok: false,
      message: `Crochets déséquilibrés : ${co} ouvrant(s) contre ${cf} fermant(s).`
    };
  }
  if (compter(code, '"') % 2 !== 0) {
    return {
      ok: false,
      message: 'Une chaîne de caractères semble ouverte sans guillemet fermant.'
    };
  }
  return { ok: true, message: 'Syntaxe de base équilibrée.' };
}

function contientMot(code: string, mot: string): boolean {
  const motif = new RegExp(`(^|[^A-Za-z0-9_])${mot}($|[^A-Za-z0-9_])`);
  return motif.test(code);
}

function analyserCodeJs(code: string, exerciceId: string): ResultatAnalyse {
  const syntaxe = syntaxeDeBase(code);
  const controles: Array<{ ok: boolean; libelle: string }> = [];
  let conseilParDefaut =
    "Relisez la consigne et comparez votre code à l'exemple corrigé du chapitre.";

  switch (exerciceId) {
    case 'chap1-vars': {
      conseilParDefaut =
        'Déclarez une variable mutable typée, par exemple : let mut compteur: i32 = 0;';
      controles.push({ ok: contientMot(code, 'let'), libelle: 'mot-clé « let » présent' });
      controles.push({
        ok: contientMot(code, 'mut'),
        libelle: 'mot-clé « mut » présent (mutabilité explicite)'
      });
      controles.push({
        ok: code.includes(':'),
        libelle: 'annotation de type présente (ex. : i32, String, f64)'
      });
      controles.push({ ok: code.includes('='), libelle: 'initialisation avec « = » présente' });
      controles.push({
        ok: code.includes(';'),
        libelle: "point-virgule de fin d'instruction présent"
      });
      break;
    }
    case 'chap2-loop': {
      conseilParDefaut =
        'Bouclez avec for ou while, filtrez avec if, et combinez vos conditions avec && ou ||.';
      controles.push({
        ok: contientMot(code, 'for') || contientMot(code, 'while'),
        libelle: 'boucle « for » ou « while » présente'
      });
      controles.push({ ok: contientMot(code, 'if'), libelle: 'condition « if » présente' });
      controles.push({
        ok: code.includes('&&') || code.includes('||'),
        libelle: 'opérateur logique « && » ou « || » présent'
      });
      controles.push({
        ok:
          code.includes('==') ||
          code.includes('!=') ||
          code.includes('<=') ||
          code.includes('>=') ||
          code.includes('<') ||
          code.includes('>'),
        libelle: 'comparaison (==, !=, <, >, <=, >=) présente'
      });
      controles.push({
        ok:
          contientMot(code, 'else') ||
          contientMot(code, 'break') ||
          contientMot(code, 'continue'),
        libelle: 'branche « else », « break » ou « continue » présente'
      });
      break;
    }
    case 'chap3-array': {
      conseilParDefaut =
        'Créez un tableau contigu [1, 2, 3], empruntez-le avec & et parcourez-le avec .iter().';
      controles.push({
        ok: code.includes('[') && code.includes(']'),
        libelle: 'crochets [ ] de tableau présents'
      });
      controles.push({ ok: code.includes('&'), libelle: 'emprunt de référence « & » présent' });
      controles.push({
        ok:
          code.includes('.iter()') ||
          code.includes('.len()') ||
          code.includes('[0]') ||
          code.includes('.get('),
        libelle: 'accès par index, .iter() ou .len() présent'
      });
      controles.push({ ok: contientMot(code, 'let'), libelle: 'déclaration « let » présente' });
      controles.push({
        ok: code.includes(';'),
        libelle: "point-virgule de fin d'instruction présent"
      });
      break;
    }
    case 'chap4-algo': {
      conseilParDefaut =
        'Définissez une fonction fn tri(...) qui parcourt le tableau et compare les éléments.';
      controles.push({
        ok: contientMot(code, 'fn'),
        libelle: 'définition de fonction « fn » présente'
      });
      controles.push({
        ok: code.includes('->') || contientMot(code, 'return'),
        libelle: 'type de retour « -> » ou « return » présent'
      });
      controles.push({
        ok: contientMot(code, 'for') || contientMot(code, 'while'),
        libelle: 'boucle de parcours « for » ou « while » présente'
      });
      controles.push({ ok: contientMot(code, 'if'), libelle: 'condition « if » présente' });
      controles.push({
        ok:
          code.includes('len()') ||
          code.includes('swap') ||
          code.includes('<') ||
          code.includes('>'),
        libelle: 'comparaison ou échange (len(), swap, <, >) présent'
      });
      break;
    }
    default: {
      conseilParDefaut = "Exercice inconnu : vérifiez l'identifiant transmis par la page.";
      controles.push({ ok: false, libelle: "identifiant d'exercice inconnu" });
      break;
    }
  }

  const reussis = controles.filter((c) => c.ok).length;
  const valide = syntaxe.ok && reussis === controles.length && controles.length > 0;
  const xpGagne = valide
    ? 100
    : Math.min(90, reussis * 10 + (syntaxe.ok ? 10 : 0));
  const titre = valide
    ? 'Exercice validé par le moteur Rust'
    : !syntaxe.ok
      ? 'Syntaxe à corriger'
      : 'Analyse en cours — quelques points à ajuster';
  const diagnostic = [
    syntaxe.message,
    ...controles.map((c) => `${c.ok ? '✓' : '✗'} ${c.libelle}`)
  ].join(' · ');
  const conseil = valide
    ? 'Parfait : tous les critères pédagogiques sont remplis. Estampillez le chapitre pour consolider votre XP.'
    : conseilParDefaut;
  return { valide, xp_gagne: xpGagne, titre, diagnostic, conseil };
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
