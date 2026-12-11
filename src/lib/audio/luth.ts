/**
 * Luth simulé — synthèse de corde pincée (Karplus-Strong).
 *
 * Aucun fichier audio : chaque hauteur est fabriquée échantillon par échantillon
 * à la première demande, puis conservée en mémoire. La corde est excitée par une
 * salve de bruit filtré, creusée par un peigne (position du plectre), puis mise
 * en boucle dans une ligne à retard dont le filtre moyenneur donne l'extinction
 * naturelle : c'est le modèle physique minimal d'une corde pincée.
 *
 * Deux cordes légèrement désaccordées sont jouées ensemble, comme les chœurs
 * doubles d'un luth de la Renaissance ; un égaliseur à trois bosses imite le
 * corps bombé de l'instrument.
 */

import type { Composition } from '$lib/audio/compositeur';

export interface Luth {
  /** Pince une corde : hauteur MIDI, instant AudioContext, vélocité 0–1, durée en secondes. */
  pincer(note: number, temps: number, velocite: number, duree: number): void;
  /** Prépare les tampons d'un thème avant la première note (évite le hoquet). */
  prechauffer(notes: readonly number[]): void;
  /** Coupe le bus et libère les tampons. */
  fermer(): void;
}

export interface OptionsLuth {
  contexte: AudioContext;
  destination: AudioNode;
  /** Retour de réverbération, facultatif. */
  reverb?: AudioNode | null;
  /** Volume général du luth, de 0 à 1. */
  volume?: number;
}

/** Fréquence tempérée d'une hauteur MIDI. */
export function frequenceMidi(note: number): number {
  return 440 * 2 ** ((note - 69) / 12);
}

/**
 * Le strict nécessaire pour fabriquer un tampon : un contexte Web Audio le
 * satisfait tel quel, un faux contexte suffit à tester la synthèse hors
 * navigateur.
 */
export interface CreeTampon {
  sampleRate: number;
  createBuffer(canaux: number, longueur: number, taux: number): AudioBuffer;
}

/**
 * Fabrique un tampon de corde pincée.
 *
 * @param brillance 0 = excitation très sombre, 1 = plectre métallique.
 * @param position  position du pincement le long de la corde (0–0,5).
 */
/** Rééchantillonnage linéaire : sert à accorder finement la corde. */
function reechantillonner(source: Float32Array, ratio: number): Float32Array {
  if (Math.abs(ratio - 1) < 1e-4) return source;
  const longueur = Math.max(2, Math.floor(source.length / ratio));
  const sortie = new Float32Array(longueur);
  for (let i = 0; i < longueur; i += 1) {
    const position = i * ratio;
    const base = Math.floor(position);
    const fraction = position - base;
    const a = source[Math.min(base, source.length - 1)];
    const b = source[Math.min(base + 1, source.length - 1)];
    sortie[i] = a + (b - a) * fraction;
  }
  return sortie;
}

export function synthetiserCorde(
  contexte: CreeTampon,
  frequence: number,
  secondes: number,
  brillance: number,
  position: number
): AudioBuffer {
  const echantillonnage = contexte.sampleRate;

  // Boucle à retard entier : c'est la forme stable de Karplus-Strong. Le filtre
  // moyenneur ajoute un demi-échantillon, d'où le −0,5 ; l'écart de fréquence
  // résiduel est ensuite corrigé par rééchantillonnage.
  const longueur = Math.max(2, Math.round(echantillonnage / frequence - 0.5));
  const frequenceNaturelle = echantillonnage / (longueur + 0.5);
  const total = Math.max(longueur * 8, Math.floor(echantillonnage * secondes));
  const brut = new Float32Array(total);
  const ligne = new Float32Array(longueur);

  // 1. Excitation : bruit blanc adouci par un filtre à un pôle.
  let lisse = 0;
  for (let i = 0; i < longueur; i += 1) {
    const blanc = Math.random() * 2 - 1;
    lisse = lisse * brillance + blanc * (1 - brillance);
    ligne[i] = lisse;
  }

  // 2. Peigne de position : le plectre ne peut pas exciter un nœud de la corde.
  const decalage = Math.max(1, Math.floor(longueur * Math.min(0.49, Math.max(0.06, position))));
  for (let i = longueur - 1; i >= decalage; i -= 1) {
    ligne[i] -= 0.82 * ligne[i - decalage];
  }

  // 3. Normalisation de l'excitation.
  let crete = 1e-6;
  for (let i = 0; i < longueur; i += 1) crete = Math.max(crete, Math.abs(ligne[i]));
  for (let i = 0; i < longueur; i += 1) ligne[i] /= crete;

  // 4. Amortissement visé : −60 dB sur la durée demandée.
  const periodes = Math.max(1, frequence * secondes);
  const amortissement = Math.min(0.9995, Math.max(0.955, Math.exp(-6.9078 / periodes)));

  // 5. Boucle de la ligne à retard, avec filtre moyenneur (perte d'aigus).
  let index = 0;
  let precedent = 0;
  for (let i = 0; i < total; i += 1) {
    const courant = ligne[index];
    brut[i] = courant;
    // Filtre moyenneur sur les deux dernières lectures : les aigus s'éteignent
    // avant les graves, comme sur une corde réelle. L'atténuation s'applique
    // une fois par aller-retour, donc une fois par période.
    ligne[index] = (courant + precedent) * 0.5 * amortissement;
    precedent = courant;
    index = (index + 1) % longueur;
  }

  // 6. Accord fin : on rééchantillonne pour viser la fréquence tempérée exacte.
  const donnees = reechantillonner(brut, frequence / frequenceNaturelle);
  const tampon = contexte.createBuffer(1, donnees.length, echantillonnage);
  const sortie = tampon.getChannelData(0);
  sortie.set(donnees);

  // 7. Fondu de queue pour éviter le clic de fin de tampon.
  const fondu = Math.min(sortie.length, Math.floor(echantillonnage * 0.08));
  for (let i = 0; i < fondu; i += 1) {
    sortie[sortie.length - 1 - i] *= i / fondu;
  }

  return tampon;
}

/** Égaliseur de corps : trois bosses, comme une caisse bombée. */
function creerCorps(contexte: AudioContext): BiquadFilterNode {
  const corps = contexte.createBiquadFilter();
  corps.type = 'peaking';
  corps.frequency.value = 190;
  corps.Q.value = 0.9;
  corps.gain.value = 3.5;

  const table = contexte.createBiquadFilter();
  table.type = 'peaking';
  table.frequency.value = 420;
  table.Q.value = 1.4;
  table.gain.value = 4.5;

  const clarté = contexte.createBiquadFilter();
  clarté.type = 'peaking';
  clarté.frequency.value = 2400;
  clarté.Q.value = 0.8;
  clarté.gain.value = -2.5;

  const coupure = contexte.createBiquadFilter();
  coupure.type = 'highpass';
  coupure.frequency.value = 82;
  coupure.Q.value = 0.7;

  corps.connect(table);
  table.connect(clarté);
  clarté.connect(coupure);
  return corps;
}

export function creerLuth({
  contexte,
  destination,
  reverb = null,
  volume = 0.5
}: OptionsLuth): Luth {
  const entree = contexte.createGain();
  entree.gain.value = volume;

  const corps = creerCorps(contexte);
  entree.connect(corps);
  corps.connect(destination);

  let envoyerReverb: GainNode | null = null;
  if (reverb) {
    envoyerReverb = contexte.createGain();
    envoyerReverb.gain.value = 0.55;
    corps.connect(envoyerReverb);
    envoyerReverb.connect(reverb);
  }

  const tampons = new Map<number, AudioBuffer>();
  const LIMITE_TAMPONS = 48;

  function tamponPour(note: number): AudioBuffer {
    const connu = tampons.get(note);
    if (connu) return connu;
    if (tampons.size >= LIMITE_TAMPONS) tampons.clear();
    const frequence = Math.max(55, Math.min(1400, frequenceMidi(note)));
    // Plus la corde est grave, plus elle résonne longtemps et plus elle est sombre.
    const secondes = Math.min(4.2, Math.max(1.4, 520 / frequence));
    const brillance = Math.min(0.86, Math.max(0.3, 0.34 + frequence / 2600));
    const position = 0.16 + Math.random() * 0.18;
    const tampon = synthetiserCorde(contexte, frequence, secondes, brillance, position);
    tampons.set(note, tampon);
    return tampon;
  }

  function pincer(note: number, temps: number, velocite: number, duree: number): void {
    const tampon = tamponPour(note);
    const enveloppe = contexte.createGain();
    const crete = Math.max(0.0001, Math.min(1, velocite) * 0.9);
    enveloppe.gain.setValueAtTime(0.0001, temps);
    enveloppe.gain.linearRampToValueAtTime(crete, temps + 0.003);
    enveloppe.gain.setTargetAtTime(0.0001, temps + Math.max(0.08, duree), 0.22);

    const pan = contexte.createStereoPanner();
    // Les cordes graves partent à gauche, les aiguës à droite : on entend la rosace.
    pan.pan.value = Math.max(-0.55, Math.min(0.55, (note - 60) / 26));

    enveloppe.connect(pan);
    pan.connect(entree);
    if (envoyerReverb) pan.connect(envoyerReverb);

    // Cordes doubles : deux lectures du même tampon, désaccordées de 3 cents.
    const desaccord = 1 + (Math.random() - 0.5) * 0.0006;
    ([[1, 0.62, 0], [1.0031, 0.38, 0.007]] as const).forEach(([ratio, mix, retard]) => {
      const source = contexte.createBufferSource();
      source.buffer = tampon;
      source.playbackRate.value = ratio * desaccord;
      const part = contexte.createGain();
      part.gain.value = mix;
      part.connect(enveloppe);
      source.connect(part);
      source.start(temps + retard);
      source.stop(temps + tampon.duration + retard + 0.05);
    });
  }

  function prechauffer(notes: readonly number[]): void {
    new Set(notes).forEach((note) => {
      tamponPour(note);
    });
  }

  function fermer(): void {
    tampons.clear();
    try {
      entree.disconnect();
      corps.disconnect();
      envoyerReverb?.disconnect();
    } catch {
      // Le graphe peut déjà être démonté : rien à signaler.
    }
  }

  return { pincer, prechauffer, fermer };
}

/** Hauteurs distinctes d'une composition, pour préchauffer les cordes. */
export function hauteursDeLaComposition(composition: Composition): number[] {
  return [...new Set(composition.notes.map((note) => note.note))];
}
