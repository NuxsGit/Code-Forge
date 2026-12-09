import assert from 'node:assert/strict';
import { test } from 'node:test';
import { creerLuth } from '../src/lib/audio/luth.ts';

/** Faux graphe Web Audio : enregistre les appels, ne produit aucun son. */
function fauxGraphe() {
  const appels = { demarrages: 0, arrets: 0, connexions: 0 };
  const parametre = () => ({
    value: 0,
    setValueAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {},
    setTargetAtTime() {},
    cancelScheduledValues() {}
  });
  const noeud = () => ({
    connect() {
      appels.connexions += 1;
    },
    disconnect() {}
  });
  const contexte = {
    sampleRate: 44100,
    createBuffer(_c: number, longueur: number) {
      const donnees = new Float32Array(longueur);
      return {
        length: longueur,
        duration: longueur / 44100,
        getChannelData: () => donnees
      };
    },
    createGain() {
      return { ...noeud(), gain: parametre() };
    },
    createBiquadFilter() {
      return { ...noeud(), type: 'peaking', frequency: parametre(), Q: parametre(), gain: parametre() };
    },
    createStereoPanner() {
      return { ...noeud(), pan: parametre() };
    },
    createBufferSource() {
      return {
        ...noeud(),
        buffer: null,
        playbackRate: parametre(),
        start() {
          appels.demarrages += 1;
        },
        stop() {
          appels.arrets += 1;
        }
      };
    }
  };
  return { contexte, appels, sortie: noeud() };
}

test('le luth pince deux cordes par note et démarre sans jeter', () => {
  const { contexte, appels, sortie } = fauxGraphe();
  const luth = creerLuth({
    contexte: contexte as unknown as AudioContext,
    destination: sortie as unknown as AudioNode,
    volume: 0.6
  });

  luth.prechauffer([57, 64]);
  luth.pincer(57, 0, 0.8, 1.2);
  luth.pincer(64, 0.25, 0.5, 0.8);

  assert.equal(appels.demarrages, 4, 'deux cordes par note');
  assert.equal(appels.arrets, 4);
  assert.ok(appels.connexions > 0);
  luth.fermer();
});
