/**
 * Compositeur stochastique du luth de F. Forge.
 *
 * Ce module ne touche pas à Web Audio : il ne produit que des données
 * (hauteurs MIDI, pas rythmiques, vélocités, percussions). On peut donc le
 * tester hors navigateur, et le même tirage sert aussi bien à afficher le
 * thème qu'à le jouer.
 *
 * Le principe tient en quatre couches :
 *  1. un tirage de graine (ou une graine imposée) qui rend tout reproductible ;
 *  2. un profil d'ambiance — médiéval, fantasie, ténèbres, scriptorium — qui
 *     fixe mode, tempo, densité, ornements et percussions ;
 *  3. un générateur de motif : chaîne de Markov sur les degrés du mode, avec
 *     contour de phrase et cadence obligée sur la tonique ;
 *  4. une couche d'ornement : mordants, doubles cordes, basses de bourdon et
 *     humanisation des vélocités.
 */

export type ModeId = 'dorien' | 'eolien' | 'ionien' | 'phrygien' | 'pentatonique';
export type ProfilId = 'medieval' | 'fantasie' | 'tenebres' | 'scriptorium';
export type RoleNote = 'melodie' | 'basse' | 'ornement' | 'accord';
export type PercussionId = 'tabor' | 'tambourin' | 'cloche';

/** Degrés des modes, en demi-tons depuis la tonique. */
export const MODES: Record<ModeId, readonly number[]> = {
  dorien: [0, 2, 3, 5, 7, 9, 10],
  eolien: [0, 2, 3, 5, 7, 8, 10],
  ionien: [0, 2, 4, 5, 7, 9, 11],
  phrygien: [0, 1, 3, 5, 7, 8, 10],
  pentatonique: [0, 3, 5, 7, 10]
};

export const NOMS_MODES: Record<ModeId, string> = {
  dorien: 'dorien',
  eolien: 'éolien',
  ionien: 'ionien',
  phrygien: 'phrygien',
  pentatonique: 'pentatonique mineure'
};

export interface Profil {
  id: ProfilId;
  titre: string;
  sousTitre: string;
  modes: readonly ModeId[];
  /** Tempo de la noire pointée, en battements par minute. */
  tempoMin: number;
  tempoMax: number;
  /** Subdivisions de la noire pointée : 2 = croches, 3 = triolets. */
  subdivision: number;
  /** Mesures par phrase : la cadence tombe à la fin de chacune. */
  mesuresPhrase: number;
  /** Nombre total de mesures tirées. */
  mesures: number;
  /** Proportion de pas faibles réellement joués (0 = très aéré). */
  densite: number;
  /** Chance de mordant sur un temps fort. */
  ornements: number;
  /** Chance de double corde (tierce ajoutée) sur un temps fort. */
  doublons: number;
  /** Chance de note de bourdon à l'octave grave, au début de chaque mesure. */
  basses: number;
  /** Chance de percussion sur les temps forts. */
  percussions: number;
  /** Demi-ton le plus aigu autorisé pour la mélodie, depuis la tonique. */
  ambitus: number;
  /** Cellules rythmiques, en pas depuis le début de la mesure. */
  cellules: readonly (readonly number[])[];
}

/** Les quatre caractères que le luth sait prendre. */
export const PROFILS: Record<ProfilId, Profil> = {
  medieval: {
    id: 'medieval',
    titre: 'Médiéval',
    sousTitre: 'danse, tabor et mordants',
    modes: ['dorien', 'ionien'],
    tempoMin: 104,
    tempoMax: 132,
    subdivision: 2,
    mesuresPhrase: 4,
    mesures: 24,
    densite: 0.82,
    ornements: 0.42,
    doublons: 0.3,
    basses: 0.55,
    percussions: 0.75,
    ambitus: 14,
    cellules: [
      [0, 2, 3, 5],
      [0, 1, 3, 4, 5],
      [0, 2, 4, 5],
      [0, 3, 5]
    ]
  },
  fantasie: {
    id: 'fantasie',
    titre: 'Fantasie',
    sousTitre: 'arpèges, cloches et largo',
    modes: ['dorien', 'ionien', 'eolien'],
    tempoMin: 68,
    tempoMax: 88,
    subdivision: 2,
    mesuresPhrase: 4,
    mesures: 20,
    densite: 0.6,
    ornements: 0.22,
    doublons: 0.42,
    basses: 0.7,
    percussions: 0.18,
    ambitus: 19,
    cellules: [
      [0, 3],
      [0, 2, 4],
      [0, 4],
      [0, 1, 4, 5]
    ]
  },
  tenebres: {
    id: 'tenebres',
    titre: 'Ténèbres',
    sousTitre: 'phrygien lent, cordes nues',
    modes: ['phrygien', 'eolien'],
    tempoMin: 48,
    tempoMax: 62,
    subdivision: 2,
    mesuresPhrase: 4,
    mesures: 16,
    densite: 0.42,
    ornements: 0.12,
    doublons: 0.18,
    basses: 0.8,
    percussions: 0.12,
    ambitus: 12,
    cellules: [
      [0, 4],
      [0, 3],
      [0, 2, 4],
      [0, 5]
    ]
  },
  scriptorium: {
    id: 'scriptorium',
    titre: 'Scriptorium',
    sousTitre: 'luth seul, doigts prudents',
    modes: ['dorien', 'pentatonique'],
    tempoMin: 56,
    tempoMax: 72,
    subdivision: 2,
    mesuresPhrase: 3,
    mesures: 18,
    densite: 0.55,
    ornements: 0.3,
    doublons: 0.2,
    basses: 0.45,
    percussions: 0,
    ambitus: 12,
    cellules: [
      [0, 2, 4],
      [0, 1, 2, 4],
      [0, 3],
      [0, 2, 3, 5]
    ]
  }
};

export const PROFILS_IDS: readonly ProfilId[] = [
  'medieval',
  'fantasie',
  'tenebres',
  'scriptorium'
];

export interface NoteLuth {
  /** Position sur la grille rythmique. */
  pas: number;
  /** Hauteur MIDI, altérations comprises. */
  note: number;
  /** Durée en pas. */
  duree: number;
  /** Vélocité de 0 à 1. */
  velocite: number;
  role: RoleNote;
  /** Décalage temporel en secondes, pour éviter la mécanique. */
  micro: number;
}

export interface Frappe {
  pas: number;
  instrument: PercussionId;
  velocite: number;
}

export interface Composition {
  graine: number;
  profil: ProfilId;
  profilTitre: string;
  mode: ModeId;
  modeTitre: string;
  /** Fréquence de la tonique, en hertz. */
  tonique: number;
  /** Hauteur MIDI de la tonique. */
  toniqueMidi: number;
  /** Battements par minute (noire pointée). */
  tempo: number;
  pasParMesure: number;
  /** Durée d'un pas, en secondes. */
  pasDuree: number;
  longueurPas: number;
  notes: NoteLuth[];
  percussions: Frappe[];
  /** Fréquence du bourdon grave, ou 0 si le profil n'en veut pas. */
  bourdon: number;
}

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
export function creerAlea(graine: number): () => number {
  let etat = graine >>> 0;
  return () => {
    etat = (etat + 0x6d2b79f5) >>> 0;
    let resultat = etat;
    resultat = Math.imul(resultat ^ (resultat >>> 15), resultat | 1);
    resultat ^= resultat + Math.imul(resultat ^ (resultat >>> 7), resultat | 61);
    return ((resultat ^ (resultat >>> 14)) >>> 0) / 4294967296;
  };
}

function entierEntre(alea: () => number, min: number, max: number): number {
  return min + Math.floor(alea() * (max - min + 1));
}

function choisir<T>(alea: () => number, valeurs: readonly T[]): T {
  return valeurs[Math.min(valeurs.length - 1, Math.floor(alea() * valeurs.length))];
}

/** Tirage pondéré : renvoie l'indice choisi. */
function tirerPondere(alea: () => number, poids: readonly number[]): number {
  const total = poids.reduce((somme, valeur) => somme + Math.max(0, valeur), 0);
  if (total <= 0) return 0;
  let seuil = alea() * total;
  for (let index = 0; index < poids.length; index += 1) {
    seuil -= Math.max(0, poids[index]);
    if (seuil <= 0) return index;
  }
  return poids.length - 1;
}

/**
 * Convertit un degré modal en hauteur MIDI.
 * Le degré peut sortir de la gamme : `-7` descend d'une octave, `7` monte d'une.
 */
export function hauteurDegre(composition: Composition, degre: number): number {
  const mode = MODES[composition.mode];
  const longueur = mode.length;
  const octave = Math.floor(degre / longueur);
  const index = ((degre % longueur) + longueur) % longueur;
  return composition.toniqueMidi + octave * 12 + mode[index];
}

/** Marche mélodique : petits pas de préférence, contour respecté. */
function degreSuivant(
  alea: () => number,
  degre: number,
  contour: number,
  ambitusMax: number
): number {
  const deltas = [0, 1, -1, 2, -2, 3, -3, 4];
  const poids = [0.55, 2.5, 1.1, 1.15, 0.7, 0.4, 0.28, 0.16];
  // Rappel doux vers le milieu du registre : la ligne ne s'effondre pas.
  const cible = Math.min(3, Math.floor(ambitusMax / 3));
  const choix = deltas[tirerPondere(alea, poids)];
  let suivant = degre + choix * (choix === 0 ? 1 : contour);
  if (suivant > ambitusMax || suivant < -1) {
    // On repart dans l'autre sens plutôt que de buter aux bornes.
    suivant = degre - choix * contour;
  }
  if (suivant > cible + 2) suivant -= 1;
  if (suivant < cible - 2) suivant += 1;
  return Math.max(-1, Math.min(ambitusMax, suivant));
}

export interface OptionsComposition {
  /** Graine du tirage ; absente ou nulle, une graine est tirée. */
  graine?: number;
  /** Profil imposé ; absent, tiré au sort. */
  profil?: ProfilId;
}

/**
 * Compose un thème complet.
 *
 * Le résultat est entièrement déterminé par `graine` : deux appels avec la
 * même graine produisent exactement la même musique, ce qui rend le moteur
 * testable et le thème « rejouable ».
 */
export function creerComposition(options: OptionsComposition = {}): Composition {
  const graine =
    options.graine && options.graine > 0
      ? Math.floor(options.graine) >>> 0
      : Math.floor(Math.random() * 0xffffffff) >>> 0;
  const alea = creerAlea(graine);

  const profilId = options.profil ?? choisir(alea, PROFILS_IDS);
  const profil = PROFILS[profilId];
  const mode = choisir(alea, profil.modes);
  // Ré3, Mi3, Fa3, Sol3 : la mélodie chante au-dessus du bourdon, la basse
  // du luth descend une octave plus bas.
  const toniqueMidi = choisir(alea, [50, 52, 53, 55] as const);
  const tempo = entierEntre(alea, profil.tempoMin, profil.tempoMax);
  const pasParMesure = 6;
  const pasDuree = 60 / tempo / profil.subdivision;

  const composition: Composition = {
    graine,
    profil: profilId,
    profilTitre: profil.titre,
    mode,
    modeTitre: NOMS_MODES[mode],
    tonique: 440 * 2 ** ((toniqueMidi - 69) / 12),
    toniqueMidi,
    tempo,
    pasParMesure,
    pasDuree,
    longueurPas: profil.mesures * pasParMesure,
    notes: [],
    percussions: [],
    bourdon: profilId === 'tenebres' || profilId === 'fantasie' ? 440 * 2 ** ((toniqueMidi - 12 - 69) / 12) : 0
  };

  const mode_ = MODES[mode];
  let degre = 0;

  for (let mesure = 0; mesure < profil.mesures; mesure += 1) {
    const debutMesure = mesure * pasParMesure;
    const mesureDePhrase = mesure % profil.mesuresPhrase;
    const derniereMesureDePhrase = mesureDePhrase === profil.mesuresPhrase - 1;
    const cellule = profil.cellules[Math.floor(alea() * profil.cellules.length)] ?? [0];
    const contour = alea() < 0.52 ? 1 : -1;

    // La basse de bourdon, une octave sous la tonique ; la quinte vient
    // répondre une mesure sur trois pour éviter la pédale monotone.
    if (alea() < profil.basses) {
      const degreBasse = (mesure % 3 === 2 && alea() < 0.6 ? 4 : 0) - mode_.length;
      composition.notes.push({
        pas: debutMesure,
        note: hauteurDegre(composition, degreBasse),
        duree: pasParMesure,
        velocite: 0.34 + alea() * 0.12,
        role: 'basse',
        micro: (alea() * 2 - 1) * 0.008
      });
    }

    // Percussions du profil.
    if (alea() < profil.percussions) {
      composition.percussions.push({
        pas: debutMesure,
        instrument: profilId === 'fantasie' ? 'cloche' : 'tabor',
        velocite: 0.55 + alea() * 0.25
      });
    }
    if (profilId === 'medieval' && alea() < profil.percussions * 0.8) {
      composition.percussions.push({
        pas: debutMesure + 3,
        instrument: 'tabor',
        velocite: 0.4 + alea() * 0.2
      });
    }
    if (profilId === 'medieval' && alea() < 0.45) {
      composition.percussions.push({
        pas: debutMesure + 5,
        instrument: 'tambourin',
        velocite: 0.22 + alea() * 0.15
      });
    }
    if (derniereMesureDePhrase && profil.percussions > 0 && alea() < profil.percussions * 0.55) {
      composition.percussions.push({
        pas: debutMesure,
        instrument: 'cloche',
        velocite: 0.2 + alea() * 0.12
      });
    }

    for (let rang = 0; rang < cellule.length; rang += 1) {
      const decalage = cellule[rang];
      if (decalage >= pasParMesure) continue;
      const pas = debutMesure + decalage;
      const tempsFort = decalage === 0 || decalage === 3;
      const dernierDePhrase = derniereMesureDePhrase && rang === cellule.length - 1;
      const ouverture = mesure === 0 && rang === 0;

      // La cadence ne se saute jamais, même sur un pas faible.
      if (!tempsFort && !dernierDePhrase && alea() > profil.densite) continue;

      if (dernierDePhrase) {
        // Cadence : la phrase se referme sur la tonique ou sa quinte.
        degre = alea() < 0.72 ? 0 : 4;
      } else if (!ouverture) {
        // Le thème s'ouvre sur la tonique, puis marche par petits pas.
        degre = degreSuivant(alea, degre, contour, profil.ambitus);
      }

      const velocite = Math.min(1, 0.52 + alea() * 0.3 + (tempsFort ? 0.12 : 0));
      const duree = dernierDePhrase ? 3 : tempsFort ? 2 : 1;

      composition.notes.push({
        pas,
        note: hauteurDegre(composition, degre),
        duree,
        velocite,
        role: 'melodie',
        micro: (alea() * 2 - 1) * 0.009
      });

      // Double corde : la tierce du mode, plus discrète, sur les temps forts.
      if (tempsFort && alea() < profil.doublons) {
        composition.notes.push({
          pas,
          note: hauteurDegre(composition, degre + 2),
          duree: duree * 0.8,
          velocite: velocite * 0.55,
          role: 'accord',
          micro: (alea() * 2 - 1) * 0.012
        });
      }

      // Mordant : deux notes très brèves qui tombent juste avant l'appui suivant.
      const suivant = cellule[rang + 1];
      if (tempsFort && suivant !== undefined && suivant - 1 > decalage && alea() < profil.ornements) {
        const ornement = degre + (alea() < 0.5 ? 1 : -1);
        composition.notes.push({
          pas: debutMesure + suivant - 1,
          note: hauteurDegre(composition, ornement),
          duree: 0.5,
          velocite: velocite * 0.45,
          role: 'ornement',
          micro: (alea() * 2 - 1) * 0.01
        });
      }
    }
  }

  composition.notes.sort((a, b) => a.pas - b.pas || a.note - b.note);
  composition.percussions.sort((a, b) => a.pas - b.pas);

  return composition;
}

/** Résumé affichable dans le chansonnier. */
export function resumerComposition(composition: Composition): string {
  return `${composition.profilTitre} · ${composition.modeTitre} · ${composition.tempo} ♩`;
}

/** Vérifie qu'une hauteur appartient bien au mode tiré. */
export function hauteurDansLeMode(composition: Composition, note: number): boolean {
  const mode = MODES[composition.mode];
  const ecart = (((note - composition.toniqueMidi) % 12) + 12) % 12;
  return mode.includes(ecart);
}
