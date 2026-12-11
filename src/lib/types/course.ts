/**
 * Types stricts du cursus F. Forge.
 *
 * Le cursus complet compte 10 tomes (`VOL. I` à `VOL. X`) de 10 leçons,
 * soit 100 leçons numérotées de 1 à 100. Chaque tome se termine par une
 * épreuve d'atelier (leçon 10, 20, 30, … 100).
 */

export type Difficulte = 'Débutant' | 'Intermédiaire' | 'Avancé' | 'Expert' | 'Maîtrise';

/** Identifiants des quatre ambiances du chansonnier de l'atelier. */
export type PisteAudioId = 'luth' | 'scriptorium' | 'fete' | 'foret' | 'donjon';

/** Métadonnées d'une leçon, disponibles sans charger son contenu complet. */
export interface LeconMeta {
  slug: string;
  /** Numéro absolu dans le cursus, de 1 à 100. */
  numero: number;
  /** Numéro du tome, de 1 à 10. */
  tome: number;
  /** Numéro romain du tome (`I` … `X`). */
  tomeRomain: string;
  tomeTitre: string;
  /** Position dans le tome, de 1 à 10. */
  numeroDansTome: number;
  titre: string;
  sousTitre: string;
  duree: string;
  difficulte: Difficulte;
  resume: string;
  tags: string[];
  /** Vrai pour les leçons 10, 20, … 100 : épreuve d'atelier. */
  epreuve: boolean;
}

/** Un tome et ses dix leçons. */
export interface TomeMeta {
  numero: number;
  romain: string;
  titre: string;
  sousTitre: string;
  description: string;
  lecons: LeconMeta[];
}

/** Section narrative du scrollytelling. */
export interface SectionLecon {
  id: string;
  numero: string;
  titre: string;
  paragraphes: string[];
  /** Lignes de la planche à illuminer, ex. `1-4` ou `2,5-7`. */
  highlightLines: string;
  /** Étape du schéma mémoire Rust (0–7), si la leçon s'y prête. */
  memoryStep?: number;
}

/** Clinique du compilateur : code faux, vrai diagnostic, correction. */
export interface CliniqueCompilateur {
  titre: string;
  codeFaux: string;
  erreur: string;
  explication: string;
  correction: string;
}

/** Règles déclaratives envoyées au moteur de règles Rust. */
export interface ReglesExercice {
  requis: string[];
  interdits: string[];
  signature: string;
  min_lignes: number;
  verifier_delimiteurs: boolean;
  xp: number;
  conseil: string;
}

/** Exercice vérifié par le moteur WASM. */
export interface Exercice {
  id: string;
  titre: string;
  consigne: string;
  codeInitial: string;
  indices: string[];
  regles: ReglesExercice;
}

/** Contenu rédactionnel d'une leçon, sans ses métadonnées d'index. */
export interface LeconContenu {
  accroche: string;
  objectifs: string[];
  codeTitle: string;
  codeLines: string[];
  sections: SectionLecon[];
  clinique: CliniqueCompilateur;
  exercice: Exercice;
}

/** Contenu complet d'une leçon publiée : métadonnées + rédaction. */
export interface Lecon extends LeconMeta, LeconContenu {}

/** Un critère de validation renvoyé par le moteur Rust. */
export interface CritereResultat {
  ok: boolean;
  libelle: string;
}

/** Retour de `analyser_code_apprenti`. */
export interface ResultatAnalyse {
  valide: boolean;
  xp_gagne: number;
  titre: string;
  diagnostic: string;
  conseil: string;
  criteres: CritereResultat[];
}

/** Bloc mémoire du schéma Stack / Heap. */
export interface BlocMemoire {
  nom: string;
  adresse: string;
  taille_octets: number;
  type: string;
  valeur: string;
}

export interface Pointeur {
  de: string;
  vers: string;
}

/** Retour de `simuler_memoire_stack_heap`. */
export interface EtatMemoire {
  etape: number;
  titre: string;
  description: string;
  stack: BlocMemoire[];
  heap: BlocMemoire[];
  pointeurs: Pointeur[];
}

export type AlgorithmeTri = 'bubble' | 'insertion' | 'quick';

/** Une étape de tri enregistrée par le moteur Rust. */
export interface EtapeTri {
  tableau: number[];
  compares: number[];
  echanges: number[];
  tries: boolean;
  comparaisons_total: number;
  echanges_total: number;
  explication: string;
}

/** Retour de `calculer_rang_scribe`. */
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

/** Ambiance du chansonnier de l'atelier. */
export interface PisteAudio {
  id: PisteAudioId;
  titre: string;
  sousTitre: string;
  humeur: string;
  tonalite: string;
  tempo: string;
  description: string;
}
