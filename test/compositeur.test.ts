import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  MODES,
  PROFILS,
  PROFILS_IDS,
  creerComposition,
  hauteurDegre,
  hauteurDansLeMode,
  resumerComposition,
  type Composition
} from '../src/lib/audio/compositeur.ts';

function noter(composition: Composition, mesure: number) {
  return composition.notes.filter(
    (note) =>
      note.role === 'melodie' && Math.floor(note.pas / composition.pasParMesure) === mesure
  );
}

test('le même tirage produit exactement la même musique', () => {
  const premiere = creerComposition({ graine: 20240607 });
  const seconde = creerComposition({ graine: 20240607 });
  assert.equal(JSON.stringify(premiere), JSON.stringify(seconde));
});

test('deux graines donnent deux thèmes différents', () => {
  const a = creerComposition({ graine: 11 });
  const b = creerComposition({ graine: 12 });
  assert.notEqual(JSON.stringify(a.notes), JSON.stringify(b.notes));
});

test('toutes les hauteurs appartiennent au mode tiré', () => {
  for (const graine of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const composition = creerComposition({ graine });
    for (const note of composition.notes) {
      assert.ok(
        hauteurDansLeMode(composition, note.note),
        `graine ${graine} : la note ${note.note} sort du mode ${composition.mode}`
      );
    }
  }
});

test('chaque thème s’ouvre sur la tonique', () => {
  for (const graine of [21, 22, 23]) {
    const composition = creerComposition({ graine });
    const ouverture = composition.notes.find((note) => note.pas === 0 && note.role === 'melodie');
    assert.ok(ouverture, 'une note mélodique doit ouvrir le thème');
    assert.equal(ouverture.note, hauteurDegre(composition, 0));
  }
});

test('chaque phrase se referme sur la tonique ou sa quinte', () => {
  for (const graine of [31, 32, 33, 34]) {
    const composition = creerComposition({ graine });
    const profil = PROFILS[composition.profil];
    const tonique = hauteurDegre(composition, 0);
    const quinte = hauteurDegre(composition, 4);
    for (let phrase = 0; phrase < profil.mesures / profil.mesuresPhrase; phrase += 1) {
      const derniere = phrase * profil.mesuresPhrase + profil.mesuresPhrase - 1;
      const notes = noter(composition, derniere);
      assert.ok(
        notes.some((note) => note.note === tonique || note.note === quinte),
        `graine ${graine} : la phrase ${phrase + 1} ne se referme pas`
      );
    }
  }
});

test('les événements restent dans la grille et dans les bornes', () => {
  for (let graine = 1; graine <= 20; graine += 1) {
    const composition = creerComposition({ graine });
    assert.ok(composition.notes.length > 0);
    for (const note of composition.notes) {
      assert.ok(note.pas >= 0 && note.pas < composition.longueurPas, `pas ${note.pas} hors grille`);
      assert.ok(note.duree > 0, 'une note doit durer');
      assert.ok(note.velocite > 0 && note.velocite <= 1, 'vélocité hors bornes');
      assert.ok(Math.abs(note.micro) <= 0.02, 'humanisation trop large');
      assert.ok(note.note >= 21 && note.note <= 108, `hauteur ${note.note} hors clavier`);
    }
    for (const frappe of composition.percussions) {
      assert.ok(frappe.pas >= 0 && frappe.pas < composition.longueurPas);
      assert.ok(frappe.velocite > 0 && frappe.velocite <= 1);
    }
  }
});

test('le tempo, la grille et le bourdon suivent le profil', () => {
  for (const profil of PROFILS_IDS) {
    const composition = creerComposition({ graine: 777, profil });
    const attendu = PROFILS[profil];
    assert.equal(composition.profil, profil);
    assert.ok(composition.tempo >= attendu.tempoMin && composition.tempo <= attendu.tempoMax);
    assert.ok(Math.abs(composition.pasDuree - 60 / composition.tempo / attendu.subdivision) < 1e-9);
    assert.equal(composition.longueurPas, attendu.mesures * composition.pasParMesure);
    assert.ok(attendu.modes.includes(composition.mode));
  }

  assert.equal(creerComposition({ graine: 5, profil: 'medieval' }).bourdon, 0);
  assert.ok(creerComposition({ graine: 5, profil: 'tenebres' }).bourdon > 0);
});

test('les percussions respectent le profil', () => {
  assert.equal(creerComposition({ graine: 88, profil: 'scriptorium' }).percussions.length, 0);
  assert.ok(creerComposition({ graine: 88, profil: 'medieval' }).percussions.length > 0);
  const tenebres = creerComposition({ graine: 88, profil: 'tenebres' });
  assert.ok(['phrygien', 'eolien'].includes(tenebres.mode));
});

test('les degrés se traduisent correctement en hauteurs', () => {
  const composition = creerComposition({ graine: 4242, profil: 'medieval' });
  const mode = MODES[composition.mode];
  assert.equal(hauteurDegre(composition, 0), composition.toniqueMidi);
  assert.equal(hauteurDegre(composition, 1), composition.toniqueMidi + mode[1]);
  assert.equal(hauteurDegre(composition, mode.length), composition.toniqueMidi + 12);
  assert.equal(hauteurDegre(composition, -mode.length), composition.toniqueMidi - 12);
});

test('le résumé est lisible et cite le mode', () => {
  const composition = creerComposition({ graine: 99 });
  const resume = resumerComposition(composition);
  assert.ok(resume.includes(composition.modeTitre));
  assert.ok(resume.includes(String(composition.tempo)));
});
