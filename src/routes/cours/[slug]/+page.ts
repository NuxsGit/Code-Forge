import { error } from '@sveltejs/kit';
import { COURSES } from '$lib/data/courses';
import type { PageLoad } from './$types';

export function entries(): Array<{ slug: string }> {
  return COURSES.map((chapitre) => ({ slug: chapitre.slug }));
}

export const load: PageLoad = ({ params }) => {
  const chapitre = COURSES.find((c) => c.slug === params.slug);
  if (!chapitre) {
    throw error(404, 'Chapitre introuvable dans le Tome I.');
  }
  return { chapitre };
};
