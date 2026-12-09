import { error } from '@sveltejs/kit';
import { chargerLecon } from '$lib/data/lecons';
import { LECONS, trouverLecon, voisins } from '$lib/data/curriculum';
import type { PageLoad } from './$types';

/** Pré-rend les 100 routes de leçon au build. */
export function entries(): Array<{ slug: string }> {
  return LECONS.map((lecon) => ({ slug: lecon.slug }));
}

export const load: PageLoad = async ({ params }) => {
  const meta = trouverLecon(params.slug);
  if (!meta) {
    throw error(404, 'Leçon introuvable dans le cursus F. Forge.');
  }
  const lecon = await chargerLecon(meta);
  const { precedente, suivante } = voisins(params.slug);
  return { meta, lecon, precedente, suivante };
};
