import { tomePublie } from '$lib/data/lecons';
import type { LeconMeta } from '$lib/types/course';

export interface StatutLecon {
  libelle: string;
  classe: string;
  note: string | null;
}

/** Statut éditorial d'une leçon : lu, en cours, à venir (et si le tome est rédigé). */
export function statutLecon(
  lecon: LeconMeta,
  lues: readonly string[],
  enCoursSlug: string
): StatutLecon {
  if (lues.includes(lecon.slug)) {
    return { libelle: 'LU ✓', classe: 'done', note: null };
  }
  if (lecon.slug === enCoursSlug) {
    return { libelle: 'EN COURS', classe: 'current', note: null };
  }
  return {
    libelle: 'À VENIR',
    classe: '',
    note: tomePublie(lecon.tome) ? null : 'en rédaction'
  };
}
