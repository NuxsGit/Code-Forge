import { writable } from 'svelte/store';

/** Résumé du thème tiré au sort par le luth génératif. */
export interface TirageGeneratif {
  /** Graine du tirage : le même nombre rejoue exactement le même thème. */
  graine: number;
  /** Profil d'ambiance (médiéval, fantasie, ténèbres, scriptorium). */
  profil: string;
  /** Mode musical utilisé. */
  mode: string;
  /** Tempo, en noires pointées par minute. */
  tempo: number;
  /** Durée du thème en secondes. */
  secondes: number;
  /** Nombre de notes jouées. */
  notes: number;
}

/** `null` tant que le luth génératif n'est pas à l'écoute. */
export const tirageGeneratif = writable<TirageGeneratif | null>(null);
