import assert from 'node:assert/strict';
import { test } from 'node:test';
import { frequenceMidi, synthetiserCorde, type CreeTampon } from '../src/lib/audio/luth.ts';

/** Faux contexte : juste ce qu'il faut pour créer un tampon mono. */
function fauxContexte(taux = 48000): CreeTampon {
  return {
    sampleRate: taux,
    createBuffer(_canaux: number, longueur: number) {
      const donnees = new Float32Array(longueur);
      return { length: longueur, duration: longueur / taux, getChannelData: () => donnees } as unknown as AudioBuffer;
    }
  };
}

function energie(donnees: Float32Array, debut: number, fin: number): number {
  let somme = 0;
  for (let i = debut; i < fin; i += 1) somme += donnees[i] * donnees[i];
  return Math.sqrt(somme / Math.max(1, fin - debut));
}

/** Période estimée par autocorrélation : mesure l'accord réel de la corde. */
function periodeEstimee(donnees: Float32Array, taux: number, frequence: number): number {
  const fenetre = Math.min(8192, donnees.length - 1);
  const debut = Math.floor(fenetre * 0.25);
  const min = Math.floor(taux / (frequence * 1.35));
  const max = Math.floor(taux / (frequence * 0.75));
  let meilleur = min;
  let meilleure = -Infinity;
  for (let retard = min; retard <= max; retard += 1) {
    let somme = 0;
    for (let i = 0; i < fenetre - retard; i += 1) {
      somme += donnees[debut + i] * donnees[debut + i + retard];
    }
    if (somme > meilleure) {
      meilleure = somme;
      meilleur = retard;
    }
  }
  return meilleur;
}

test('la fréquence tempérée suit la gamme', () => {
  assert.ok(Math.abs(frequenceMidi(69) - 440) < 1e-9);
  assert.ok(Math.abs(frequenceMidi(81) - 880) < 1e-9);
  assert.ok(Math.abs(frequenceMidi(57) - 220) < 1e-9);
});

test('la corde pincée est un signal fini, audible et décroissant', () => {
  const contexte = fauxContexte();
  for (const note of [45, 52, 57, 64, 71]) {
    const frequence = frequenceMidi(note);
    const tampon = synthetiserCorde(contexte, frequence, 2.4, 0.5, 0.22);
    const donnees = tampon.getChannelData(0);

    assert.equal(donnees.length, tampon.length);
    for (let i = 0; i < donnees.length; i += 137) {
      assert.ok(Number.isFinite(donnees[i]), `échantillon non fini à ${i}`);
    }

    const debut = energie(donnees, 0, Math.floor(donnees.length * 0.1));
    const fin = energie(donnees, Math.floor(donnees.length * 0.9), donnees.length);
    assert.ok(debut > 0.02, `attaque trop faible (${debut.toFixed(4)})`);
    assert.ok(fin < debut * 0.5, 'la corde ne s’éteint pas');

    let crete = 0;
    for (let i = 0; i < donnees.length; i += 1) crete = Math.max(crete, Math.abs(donnees[i]));
    assert.ok(crete <= 1.5, `crête excessive (${crete.toFixed(3)})`);
  }
});

test('la corde est accordée juste (autocorrélation)', () => {
  const contexte = fauxContexte();
  for (const note of [45, 57, 64]) {
    const frequence = frequenceMidi(note);
    const donnees = synthetiserCorde(contexte, frequence, 1.8, 0.45, 0.2).getChannelData(0);
    const periode = periodeEstimee(donnees, contexte.sampleRate, frequence);
    const estimee = contexte.sampleRate / periode;
    const ecartCents = 1200 * Math.log2(estimee / frequence);
    assert.ok(
      Math.abs(ecartCents) < 5,
      `note ${note} : écart de ${ecartCents.toFixed(1)} cents`
    );
  }
});

test('une corde grave résonne plus longtemps qu’une aiguë', () => {
  const contexte = fauxContexte();
  const grave = synthetiserCorde(contexte, frequenceMidi(45), 3, 0.4, 0.2).getChannelData(0);
  const aigue = synthetiserCorde(contexte, frequenceMidi(76), 3, 0.4, 0.2).getChannelData(0);
  const queue = (donnees: Float32Array) =>
    energie(donnees, Math.floor(donnees.length * 0.6), donnees.length);
  assert.ok(queue(grave) > queue(aigue), 'la corde grave doit tenir plus longtemps');
});
