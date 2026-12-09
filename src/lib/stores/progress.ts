import { browser } from '$app/environment';
import { writable } from 'svelte/store';

export interface ProgressState {
  xp: number;
  chapitresLus: string[];
  exercicesValides: string[];
  derniereVisite: string | null;
}

const CLE = 'code-forge-progress';

const DEFAUT: ProgressState = {
  xp: 0,
  chapitresLus: [],
  exercicesValides: [],
  derniereVisite: null
};

function chargerInitial(): ProgressState {
  if (!browser) return { ...DEFAUT };
  try {
    const brut = localStorage.getItem(CLE);
    if (!brut) return { ...DEFAUT };
    const parse: Partial<ProgressState> = JSON.parse(brut) as Partial<ProgressState>;
    return {
      xp: typeof parse.xp === 'number' ? parse.xp : 0,
      chapitresLus: Array.isArray(parse.chapitresLus) ? parse.chapitresLus : [],
      exercicesValides: Array.isArray(parse.exercicesValides) ? parse.exercicesValides : [],
      derniereVisite: typeof parse.derniereVisite === 'string' ? parse.derniereVisite : null
    };
  } catch {
    return { ...DEFAUT };
  }
}

export const progress = writable<ProgressState>(chargerInitial());

if (browser) {
  progress.subscribe((etat) => {
    try {
      localStorage.setItem(CLE, JSON.stringify(etat));
    } catch {
      // Stockage indisponible (navigation privée) : la progression reste en mémoire.
    }
  });
}

/** Ajoute de l'XP (jamais négatif). */
export function ajouterXp(points: number): void {
  progress.update((etat) => ({
    ...etat,
    xp: Math.max(0, etat.xp + points),
    derniereVisite: new Date().toISOString()
  }));
}

/**
 * Marque un chapitre comme lu et attribue son XP (une seule fois par chapitre).
 * Retourne true si l'XP a été attribuée.
 */
export function marquerChapitreLu(slug: string, xp: number): boolean {
  let attribue = false;
  progress.update((etat) => {
    if (etat.chapitresLus.includes(slug)) return etat;
    attribue = true;
    return {
      ...etat,
      xp: etat.xp + xp,
      chapitresLus: [...etat.chapitresLus, slug],
      derniereVisite: new Date().toISOString()
    };
  });
  return attribue;
}

/**
 * Valide un exercice et attribue son XP (une seule fois par exercice).
 * Retourne true si l'XP a été attribuée.
 */
export function marquerExerciceValide(exerciceId: string, xp: number): boolean {
  let attribue = false;
  progress.update((etat) => {
    if (etat.exercicesValides.includes(exerciceId)) return etat;
    attribue = true;
    return {
      ...etat,
      xp: etat.xp + xp,
      exercicesValides: [...etat.exercicesValides, exerciceId],
      derniereVisite: new Date().toISOString()
    };
  });
  return attribue;
}

/** Réinitialise entièrement la progression (bouton discret de la page d'accueil). */
export function reinitialiserProgression(): void {
  progress.set({ ...DEFAUT });
}
