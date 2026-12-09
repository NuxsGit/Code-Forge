/**
 * Types stricts de F. Forge : chapitres, étapes de scrollytelling,
 * exercices et retours JSON du moteur Rust WebAssembly.
 */

export interface SectionCours {
  /** Identifiant unique de la section (ex. « s1 »). */
  id: string;
  /** Numéro éditorial (ex. « § I »). */
  numero: string;
  /** Titre de la section. */
  titre: string;
  /** Paragraphes narratifs du bloc de scrollytelling. */
  paragraphes: string[];
  /** Lignes de code à illuminer, ex. « 1-4 » ou « 3,5-7 ». */
  highlightLines: string;
  /** Étape du simulateur mémoire Rust (0 à 7). */
  memoryStep: number;
}

export interface Exercice {
  /** Identifiant transmis au moteur Rust (ex. « chap1-vars »). */
  id: string;
  /** Titre de l'exercice. */
  titre: string;
  /** Consigne rédigée pour l'apprenti. */
  consigne: string;
  /** Code initial (volontairement incomplet) proposé dans l'éditeur. */
  codeInitial: string;
  /** Indices progressifs affichés sous l'éditeur. */
  indices: string[];
}

export interface Chapter {
  /** Slug de la route (ex. « fondations-memoire »). */
  slug: string;
  /** Numéro romain (ex. « I »). */
  numero: string;
  /** Numéro arabe (1 à 4). */
  numeroArabe: number;
  /** Titre du chapitre (ex. « Variables, Types & Mémoire »). */
  titre: string;
  /** Thème technique en italique (ex. « Stack & Heap »). */
  theme: string;
  /** Résumé d'une ligne pour le sommaire. */
  resume: string;
  /** Paragraphe d'accroche (lede) du chapitre. */
  accroche: string;
  /** Durée de lecture estimée (ex. « 12 min »). */
  dureeLecture: string;
  /** XP gagnés à l'estampille du chapitre. */
  xp: number;
  /** Titre de la planche de code (ex. « PLANCHE I § MÉMOIRE STACK & HEAP »). */
  codeTitle: string;
  /** Lignes de code de la planche technique. */
  codeLines: string[];
  /** Exercice interactif validé par le moteur Rust. */
  exercice: Exercice;
  /** Sections narratives du scrollytelling. */
  sections: SectionCours[];
}

/** Retour JSON de `analyser_code_apprenti`. */
export interface ResultatAnalyse {
  valide: boolean;
  xp_gagne: number;
  titre: string;
  diagnostic: string;
  conseil: string;
}

/** Une étape enregistrée de `simuler_tri_pas_a_pas`. */
export interface EtapeTri {
  tableau: number[];
  compares: number[];
  echanges: number[];
  tries: boolean;
  comparaisons_total: number;
  echanges_total: number;
  explication: string;
}

/** Un bloc mémoire (Stack ou Heap) de `simuler_memoire_stack_heap`. */
export interface BlocMemoire {
  nom: string;
  adresse: string;
  taille_octets: number;
  type: string;
  valeur: string;
}

/** Un pointeur actif entre deux blocs mémoire. */
export interface Pointeur {
  de: string;
  vers: string;
}

/** État complet de `simuler_memoire_stack_heap`. */
export interface EtatMemoire {
  etape: number;
  titre: string;
  description: string;
  stack: BlocMemoire[];
  heap: BlocMemoire[];
  pointeurs: Pointeur[];
}

/** Retour JSON de `calculer_rang_scribe`. */
export interface ResultatRang {
  rang: string;
  niveau: number;
  xp: number;
  xp_min_palier: number;
  xp_max_palier: number;
  pourcentage: number;
  prochain_rang: string;
  xp_restant: number;
}

/** Algorithmes de tri supportés par le banc d'essai. */
export type AlgorithmeTri = 'bubble' | 'insertion' | 'quick';
