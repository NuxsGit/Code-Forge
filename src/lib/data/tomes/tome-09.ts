import type { LeconContenu } from '$lib/types/course';

/**
 * Tome IX — Programmation Asynchrone, Réseau & Systèmes (leçons 81 à 90).
 *
 * Les dix métadonnées de ce tome sont déjà indexées dans `curriculum.ts` :
 * elles apparaissent au sommaire, dans la recherche et dans la navigation.
 * Le texte intégral des leçons est livré à l'étape éditoriale suivante ; d'ici
 * là, la page de leçon rend une notice « édition en préparation » construite
 * à partir de ces métadonnées — aucun contenu n'est simulé.
 */
export const contenus: Record<string, LeconContenu> = {};
