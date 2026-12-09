import type { Lecon, LeconContenu, LeconMeta } from '$lib/types/course';

/**
 * Chargement paresseux du contenu d'une leçon.
 *
 * `curriculum.ts` ne contient que les métadonnées : ce module va chercher le
 * texte dans le fichier du tome concerné, si bien que la page d'accueil et le
 * sommaire n'embarquent jamais les 100 leçons. Vite découpe un chunk par tome.
 */

interface ModuleTome {
  contenus: Record<string, LeconContenu>;
}

/** Tomes dont le contenu intégral est publié. */
export const TOMES_PUBLIES: readonly number[] = [1, 2];

const CHARGEURS: Record<number, () => Promise<ModuleTome>> = {
  1: () => import('./tomes/tome-01') as Promise<ModuleTome>,
  2: () => import('./tomes/tome-02') as Promise<ModuleTome>,
  3: () => import('./tomes/tome-03') as Promise<ModuleTome>,
  4: () => import('./tomes/tome-04') as Promise<ModuleTome>,
  5: () => import('./tomes/tome-05') as Promise<ModuleTome>,
  6: () => import('./tomes/tome-06') as Promise<ModuleTome>,
  7: () => import('./tomes/tome-07') as Promise<ModuleTome>,
  8: () => import('./tomes/tome-08') as Promise<ModuleTome>,
  9: () => import('./tomes/tome-09') as Promise<ModuleTome>,
  10: () => import('./tomes/tome-10') as Promise<ModuleTome>
};

/** Vrai si le tome est entièrement rédigé. */
export function tomePublie(numero: number): boolean {
  return TOMES_PUBLIES.includes(numero);
}

/**
 * Retourne la leçon complète (métadonnées + contenu) ou `null` si son tome
 * n'est pas encore publié.
 */
export async function chargerLecon(meta: LeconMeta): Promise<Lecon | null> {
  const chargeur = CHARGEURS[meta.tome];
  if (!chargeur) return null;
  const module = await chargeur();
  const contenu = module.contenus[meta.slug];
  if (!contenu) return null;
  return { ...meta, ...contenu };
}
