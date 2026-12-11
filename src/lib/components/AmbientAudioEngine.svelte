<script lang="ts">
  import { browser } from '$app/environment';
  import { untrack } from 'svelte';
  import type { PisteAudio, PisteAudioId } from '$lib/types/course';
  import {
    basculerAudio,
    choisirPiste,
    definirVolume,
    settings
  } from '$lib/stores/settings';
  import { tirageGeneratif } from '$lib/stores/ambiance';
  import {
    creerComposition,
    hauteurDegre,
    type Composition,
    type Frappe,
    type NoteLuth
  } from '$lib/audio/compositeur';
  import { creerLuth, hauteursDeLaComposition } from '$lib/audio/luth';

  /**
   * Chansonnier de l'atelier — synthèse 100 % Web Audio, aucun fichier audio.
   *
   * Cinq ambiances, dont une entièrement générative :
   *  - Luth de Forge : corde pincée Karplus-Strong et compositeur stochastique ;
   *    mode, tempo, motif et ornements sont tirés au sort, et le thème se
   *    renouvelle à chaque reprise.
   *
   * Quatre ambiances écrites note par note :
   *  - Scriptorium : bourdon grave en quinte, luth dorien, bruit de papier.
   *  - Fête au château : tabor, tambourin, vielle et mélodie dorienne rapide.
   *  - Forêt de fantasie : nappe, harpe arpégée, cloches cristallines, vent.
   *  - Donjon : bourdon dissonant, battements de cœur, cloches lointaines.
   *
   * Le lecteur démarre toujours coupé (politique autoplay), mémorise la piste
   * et le volume, et se pilote depuis l'en-tête de gazette.
   */

  const PISTES: PisteAudio[] = [
    {
      id: 'luth',
      titre: 'Luth de Forge',
      sousTitre: 'corde pincée & tirage au sort',
      humeur: 'Improvisé',
      tonalite: 'tirage aléatoire',
      tempo: '♩ 48–132 selon le tirage',
      description:
        'Un luth simulé corde par corde (Karplus-Strong, cordes doubles, caisse bombée) et un compositeur stochastique : profil, mode, tempo, motif et ornements sont tirés au sort, puis un nouveau thème naît à chaque reprise. Médiéval, fantasie, ténèbres ou scriptorium — personne ne sait ce que la rosace va chanter.'
    },
    {
      id: 'scriptorium',
      titre: 'Scriptorium',
      sousTitre: 'luth dorien & feu de cheminée',
      humeur: 'Contemplatif',
      tonalite: 'Ré dorien',
      tempo: '♩ ≈ 40',
      description:
        'Deux oscillateurs accordés en quinte, un luth feutré qui marche lentement dans le mode dorien, un bruit brun de papier. L’ambiance de travail par défaut.'
    },
    {
      id: 'fete',
      titre: 'Fête au Château',
      sousTitre: 'tabor, tambourin & vielle',
      humeur: 'Festif',
      tonalite: 'Ré dorien · 6/8',
      tempo: '♩ ≈ 112',
      description:
        'Danse médiévale : grosse caisse sur les temps forts, tambourin en doubles croches, vielle en pédale et mélodie dorienne à danser. Le mode « banquet ».'
    },
    {
      id: 'foret',
      titre: 'Forêt de Fantasie',
      sousTitre: 'harpe, nappe & cloches',
      humeur: 'Fantasy',
      tonalite: 'Ré majeur / si mineur',
      tempo: '♩ ≈ 72',
      description:
        'Nappe de cuivres doux, harpe en arpèges de septièmes majeures, cloches cristallines et vent lointain. La bande-son des grandes traversées.'
    },
    {
      id: 'donjon',
      titre: 'Donjon',
      sousTitre: 'bourdon dissonant & battements',
      humeur: 'Dark fantasy',
      tonalite: 'Ré mineur · seconde mineure',
      tempo: '♩ ≈ 54',
      description:
        'Bourdon très grave frotté d’une seconde mineure, battements de cœur espacés, cloches de pierre. À réserver aux chapitres sur unsafe et les interblocages.'
    }
  ];

  let ouvert = $state(false);
  let panneau: HTMLElement | null = $state(null);
  let graphe: AudioContext | null = null;
  let master: GainNode | null = null;
  let reverb: GainNode | null = null;
  let timer: number | null = null;
  let pas = 0;
  let prochaineDate = 0;
  let pasDuree = 0.5;
  let jouerPas: ((index: number, temps: number) => void) | null = null;
  let arreterPiste: (() => void) | null = null;

  let pisteCourante = $derived(PISTES.find((piste) => piste.id === $settings.piste) ?? PISTES[0]);

  // ---------------------------------------------------------------------------
  // Briques de synthèse
  // ---------------------------------------------------------------------------

  function note(
    contexte: AudioContext,
    destination: AudioNode,
    frequence: number,
    temps: number,
    duree: number,
    forme: OscillatorType,
    volume: number,
    attaque = 0.01
  ): void {
    const oscillateur = contexte.createOscillator();
    oscillateur.type = forme;
    oscillateur.frequency.setValueAtTime(frequence, temps);
    const enveloppe = contexte.createGain();
    enveloppe.gain.setValueAtTime(0.0001, temps);
    enveloppe.gain.exponentialRampToValueAtTime(volume, temps + attaque);
    enveloppe.gain.exponentialRampToValueAtTime(0.0001, temps + duree);
    oscillateur.connect(enveloppe);
    enveloppe.connect(destination);
    if (reverb) enveloppe.connect(reverb);
    oscillateur.start(temps);
    oscillateur.stop(temps + duree + 0.05);
  }

  function bruit(
    contexte: AudioContext,
    destination: AudioNode,
    temps: number,
    duree: number,
    volume: number,
    frequence: number,
    type: BiquadFilterType,
    q = 1
  ): void {
    const longueur = Math.max(1, Math.floor(contexte.sampleRate * duree));
    const tampon = contexte.createBuffer(1, longueur, contexte.sampleRate);
    const donnees = tampon.getChannelData(0);
    for (let i = 0; i < longueur; i += 1) {
      donnees[i] = Math.random() * 2 - 1;
    }
    const source = contexte.createBufferSource();
    source.buffer = tampon;
    const filtre = contexte.createBiquadFilter();
    filtre.type = type;
    filtre.frequency.value = frequence;
    filtre.Q.value = q;
    const enveloppe = contexte.createGain();
    enveloppe.gain.setValueAtTime(0.0001, temps);
    enveloppe.gain.exponentialRampToValueAtTime(volume, temps + 0.004);
    enveloppe.gain.exponentialRampToValueAtTime(0.0001, temps + duree);
    source.connect(filtre);
    filtre.connect(enveloppe);
    enveloppe.connect(destination);
    source.start(temps);
    source.stop(temps + duree + 0.02);
  }

  function tambour(contexte: AudioContext, destination: AudioNode, temps: number, volume: number): void {
    const oscillateur = contexte.createOscillator();
    oscillateur.type = 'sine';
    oscillateur.frequency.setValueAtTime(120, temps);
    oscillateur.frequency.exponentialRampToValueAtTime(45, temps + 0.18);
    const enveloppe = contexte.createGain();
    enveloppe.gain.setValueAtTime(volume, temps);
    enveloppe.gain.exponentialRampToValueAtTime(0.0001, temps + 0.32);
    oscillateur.connect(enveloppe);
    enveloppe.connect(destination);
    oscillateur.start(temps);
    oscillateur.stop(temps + 0.4);
  }

  function cloche(
    contexte: AudioContext,
    destination: AudioNode,
    frequence: number,
    temps: number,
    volume: number
  ): void {
    [1, 2.76, 5.4].forEach((partiel, index) => {
      const oscillateur = contexte.createOscillator();
      oscillateur.type = 'sine';
      oscillateur.frequency.value = frequence * partiel;
      const enveloppe = contexte.createGain();
      const attenuation = volume / (index + 1.6);
      enveloppe.gain.setValueAtTime(0.0001, temps);
      enveloppe.gain.exponentialRampToValueAtTime(attenuation, temps + 0.01);
      enveloppe.gain.exponentialRampToValueAtTime(0.0001, temps + 3.4 / (index + 1));
      oscillateur.connect(enveloppe);
      enveloppe.connect(destination);
      if (reverb) enveloppe.connect(reverb);
      oscillateur.start(temps);
      oscillateur.stop(temps + 3.6);
    });
  }

  function bruitContinu(
    contexte: AudioContext,
    destination: AudioNode,
    volume: number,
    frequence: number,
    type: BiquadFilterType,
    q = 0.7
  ): () => void {
    const duree = 3;
    const tampon = contexte.createBuffer(1, contexte.sampleRate * duree, contexte.sampleRate);
    const donnees = tampon.getChannelData(0);
    let dernier = 0;
    for (let i = 0; i < donnees.length; i += 1) {
      const blanc = Math.random() * 2 - 1;
      dernier = (dernier + 0.02 * blanc) / 1.02;
      donnees[i] = dernier * 3.4;
    }
    const source = contexte.createBufferSource();
    source.buffer = tampon;
    source.loop = true;
    const filtre = contexte.createBiquadFilter();
    filtre.type = type;
    filtre.frequency.value = frequence;
    filtre.Q.value = q;
    const gain = contexte.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(volume, contexte.currentTime + 2.5);
    source.connect(filtre);
    filtre.connect(gain);
    gain.connect(destination);
    source.start();
    return () => {
      gain.gain.cancelScheduledValues(contexte.currentTime);
      gain.gain.linearRampToValueAtTime(0, contexte.currentTime + 0.4);
      source.stop(contexte.currentTime + 0.5);
    };
  }

  function bourdon(
    contexte: AudioContext,
    destination: AudioNode,
    frequences: number[],
    volume: number,
    coupure: number
  ): () => void {
    const filtre = contexte.createBiquadFilter();
    filtre.type = 'lowpass';
    filtre.frequency.value = coupure;
    const gain = contexte.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(volume, contexte.currentTime + 2);
    filtre.connect(gain);
    gain.connect(destination);
    const oscillateurs = frequences.map((frequence, index) => {
      const oscillateur = contexte.createOscillator();
      oscillateur.type = index % 2 === 0 ? 'sine' : 'triangle';
      oscillateur.frequency.value = frequence;
      oscillateur.connect(filtre);
      oscillateur.start();
      return oscillateur;
    });
    return () => {
      gain.gain.cancelScheduledValues(contexte.currentTime);
      gain.gain.linearRampToValueAtTime(0, contexte.currentTime + 0.4);
      oscillateurs.forEach((oscillateur) => oscillateur.stop(contexte.currentTime + 0.5));
    };
  }

  // ---------------------------------------------------------------------------
  // Les quatre compositions
  // ---------------------------------------------------------------------------

  const DORIEN = [146.83, 164.81, 174.61, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63, 349.23];

  function composer(id: PisteAudioId): void {
    if (!graphe || !master) return;
    const contexte = graphe;
    const sortie = master;
    const arrets: Array<() => void> = [];
    if (id !== 'luth') tirageGeneratif.set(null);

    if (id === 'scriptorium') {
      pasDuree = 1.9;
      arrets.push(bourdon(contexte, sortie, [73.42, 110.0], 0.06, 220));
      arrets.push(bruitContinu(contexte, sortie, 0.02, 480, 'bandpass', 0.5));
      let index = 4;
      jouerPas = (_pas, temps) => {
        if (Math.random() < 0.72) {
          index = Math.min(
            DORIEN.length - 1,
            Math.max(0, index + Math.floor(Math.random() * 5) - 2)
          );
          note(contexte, sortie, DORIEN[index], temps, 1.8, 'triangle', 0.09, 0.03);
          if (Math.random() < 0.3) {
            note(contexte, sortie, DORIEN[index] * 2, temps + 0.22, 1.2, 'sine', 0.03, 0.02);
          }
        }
      };
    }

    if (id === 'fete') {
      pasDuree = 60 / 112 / 2;
      arrets.push(bourdon(contexte, sortie, [146.83, 220.0, 293.66], 0.035, 900));
      const motif = [
        [0, 4, 7, 4],
        [2, 5, 9, 5],
        [4, 7, 9, 7],
        [2, 4, 5, 2]
      ];
      jouerPas = (index, temps) => {
        const tempsFort = index % 8;
        if (tempsFort === 0 || tempsFort === 3) {
          tambour(contexte, sortie, temps, 0.16);
          bruit(contexte, sortie, temps, 0.12, 0.05, 1800, 'highpass');
        }
        if (tempsFort === 2 || tempsFort === 6) {
          bruit(contexte, sortie, temps, 0.07, 0.035, 3200, 'highpass');
        }
        if (index % 2 === 0) {
          bruit(contexte, sortie, temps, 0.05, 0.012, 6000, 'highpass');
        }
        const mesure = Math.floor(index / 16) % motif.length;
        const tempsMesure = index % 16;
        if (tempsMesure % 2 === 0) {
          const degre = motif[mesure][(tempsMesure / 2) % 4];
          note(contexte, sortie, DORIEN[degre], temps, 0.34, 'sawtooth', 0.035, 0.01);
          if (tempsMesure % 4 === 0) {
            note(contexte, sortie, DORIEN[degre] * 2, temps, 0.22, 'square', 0.012, 0.01);
          }
        }
      };
    }

    if (id === 'foret') {
      pasDuree = 0.34;
      arrets.push(bourdon(contexte, sortie, [73.42, 146.83, 220.0], 0.04, 1400));
      arrets.push(bruitContinu(contexte, sortie, 0.014, 900, 'bandpass', 0.35));
      const accords = [
        [146.83, 185.0, 220.0, 277.18],
        [123.47, 146.83, 185.0, 246.94],
        [98.0, 123.47, 146.83, 196.0],
        [110.0, 146.83, 185.0, 220.0]
      ];
      let arpege = 0;
      jouerPas = (index, temps) => {
        const accord = accords[Math.floor(index / 8) % accords.length];
        const noteAccord = accord[arpege % accord.length];
        note(contexte, sortie, noteAccord, temps, 1.1, 'triangle', 0.05, 0.02);
        if (arpege % 4 === 0) {
          note(contexte, sortie, noteAccord * 2, temps + 0.08, 0.9, 'sine', 0.02, 0.02);
        }
        arpege += 1;
        if (index % 16 === 0) {
          cloche(contexte, sortie, 587.33, temps, 0.035);
        }
        if (index % 24 === 12) {
          cloche(contexte, sortie, 880.0, temps + 0.12, 0.02);
        }
      };
    }

    if (id === 'donjon') {
      pasDuree = 1.15;
      arrets.push(bourdon(contexte, sortie, [36.71, 73.42, 77.78], 0.07, 160));
      arrets.push(bruitContinu(contexte, sortie, 0.02, 260, 'lowpass', 0.9));
      jouerPas = (index, temps) => {
        const cycle = index % 8;
        if (cycle === 0 || cycle === 1) {
          tambour(contexte, sortie, temps, 0.11);
        }
        if (cycle === 4) {
          tambour(contexte, sortie, temps, 0.07);
        }
        if (cycle === 7 && Math.random() < 0.6) {
          cloche(contexte, sortie, 110.0, temps, 0.03);
        }
        if (cycle === 3 && Math.random() < 0.35) {
          bruit(contexte, sortie, temps, 0.6, 0.02, 300, 'bandpass', 0.6);
        }
      };
    }

    if (id === 'luth') {
      const luth = creerLuth({ contexte, destination: sortie, reverb, volume: 0.62 });
      arrets.push(() => luth.fermer());

      let arretsTheme: Array<() => void> = [];
      let theme = creerComposition();
      let notesParPas = indexerNotes(theme);
      let percussionsParPas = indexerPercussions(theme);

      function installer(nouveauTheme: Composition): void {
        arretsTheme.forEach((arreter) => arreter());
        arretsTheme = [];
        if (nouveauTheme.bourdon > 0) {
          arretsTheme.push(
            bourdon(
              contexte,
              sortie,
              [nouveauTheme.bourdon, nouveauTheme.bourdon * 1.5],
              0.045,
              240
            )
          );
        }
        luth.prechauffer(hauteursDeLaComposition(nouveauTheme));
        tirageGeneratif.set({
          graine: nouveauTheme.graine,
          profil: nouveauTheme.profilTitre,
          mode: nouveauTheme.modeTitre,
          tempo: nouveauTheme.tempo,
          secondes: Math.round(nouveauTheme.longueurPas * nouveauTheme.pasDuree),
          notes: nouveauTheme.notes.length
        });
      }

      installer(theme);
      pasDuree = theme.pasDuree;

      jouerPas = (index, temps) => {
        // Toutes les X mesures, un thème neuf : la génération ne s'arrête jamais.
        if (index > 0 && index % theme.longueurPas === 0) {
          theme = creerComposition();
          installer(theme);
          notesParPas = indexerNotes(theme);
          percussionsParPas = indexerPercussions(theme);
          pasDuree = theme.pasDuree;
        }
        const position = index % theme.longueurPas;

        for (const note of notesParPas.get(position) ?? []) {
          luth.pincer(note.note, temps + note.micro, note.velocite, note.duree * theme.pasDuree);
        }
        for (const frappe of percussionsParPas.get(position) ?? []) {
          frapperPercussion(frappe, temps, theme);
        }
      };

      arrets.push(() => {
        arretsTheme.forEach((arreter) => arreter());
        arretsTheme = [];
      });
    }

    arreterPiste = () => arrets.forEach((arreter) => arreter());
  }

  /** Regroupe les notes d'un thème par position rythmique. */
  function indexerNotes(theme: Composition): Map<number, NoteLuth[]> {
    const carte = new Map<number, NoteLuth[]>();
    for (const note of theme.notes) {
      const liste = carte.get(note.pas);
      if (liste) liste.push(note);
      else carte.set(note.pas, [note]);
    }
    return carte;
  }

  /** Regroupe les frappes d'un thème par position rythmique. */
  function indexerPercussions(theme: Composition): Map<number, Frappe[]> {
    const carte = new Map<number, Frappe[]>();
    for (const frappe of theme.percussions) {
      const liste = carte.get(frappe.pas);
      if (liste) liste.push(frappe);
      else carte.set(frappe.pas, [frappe]);
    }
    return carte;
  }

  /** Percussions du luth : tabor, tambourin et cloche accordée sur la tonique. */
  function frapperPercussion(frappe: Frappe, temps: number, theme: Composition): void {
    if (!graphe || !master) return;
    if (frappe.instrument === 'tabor') {
      tambour(graphe, master, temps, frappe.velocite * 0.42);
    } else if (frappe.instrument === 'tambourin') {
      bruit(graphe, master, temps, 0.07, frappe.velocite * 0.09, 5200, 'highpass');
    } else {
      cloche(graphe, master, frequenceDe(theme, 7), temps, frappe.velocite * 0.06);
    }
  }

  /** Fréquence d'un degré du thème (utile aux percussions accordées). */
  function frequenceDe(theme: Composition, degre: number): number {
    return 440 * 2 ** ((hauteurDegre(theme, degre) - 69) / 12);
  }

  // ---------------------------------------------------------------------------
  // Moteur
  // ---------------------------------------------------------------------------

  function demarrer(): void {
    if (!browser || graphe) return;
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    graphe = new AC();
    void graphe.resume();

    const compresseur = graphe.createDynamicsCompressor();
    compresseur.threshold.value = -18;
    compresseur.ratio.value = 3;
    compresseur.connect(graphe.destination);

    master = graphe.createGain();
    master.gain.value = $settings.volume * 0.7;
    master.connect(compresseur);

    // Réverbération : impulsion générée (bruit décroissant), aucun fichier.
    const convolueur = graphe.createConvolver();
    const duree = 2.8;
    const impulsion = graphe.createBuffer(
      2,
      Math.floor(graphe.sampleRate * duree),
      graphe.sampleRate
    );
    for (let canal = 0; canal < 2; canal += 1) {
      const donnees = impulsion.getChannelData(canal);
      for (let i = 0; i < donnees.length; i += 1) {
        const decroissance = (1 - i / donnees.length) ** 2.6;
        donnees[i] = (Math.random() * 2 - 1) * decroissance * 0.6;
      }
    }
    convolueur.buffer = impulsion;
    const gainReverb = graphe.createGain();
    gainReverb.gain.value = 0.22;
    reverb = graphe.createGain();
    reverb.gain.value = 0.4;
    reverb.connect(convolueur);
    convolueur.connect(gainReverb);
    gainReverb.connect(master);

    pas = 0;
    composer($settings.piste);
    prochaineDate = graphe.currentTime + 0.15;
    timer = window.setInterval(planifier, 25);
  }

  function planifier(): void {
    if (!graphe || !jouerPas) return;
    while (prochaineDate < graphe.currentTime + 0.25) {
      jouerPas(pas, prochaineDate);
      pas += 1;
      prochaineDate += pasDuree;
    }
  }

  function arreter(): void {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
    tirageGeneratif.set(null);
    if (arreterPiste) {
      arreterPiste();
      arreterPiste = null;
    }
    jouerPas = null;
    reverb = null;
    if (graphe) {
      void graphe.close();
      graphe = null;
      master = null;
    }
  }

  function changerPiste(id: PisteAudioId): void {
    choisirPiste(id);
  }

  $effect(() => {
    if (!browser) return;
    if ($settings.audioOn) untrack(() => demarrer());
    else arreter();
    return () => arreter();
  });

  // Changement de piste : on reconstruit la composition sans couper le contexte.
  $effect(() => {
    const id = $settings.piste;
    if (!browser || !graphe || !$settings.audioOn) return;
    untrack(() => {
      if (arreterPiste) {
        arreterPiste();
        arreterPiste = null;
      }
      jouerPas = null;
      pas = 0;
      composer(id);
      if (graphe) prochaineDate = graphe.currentTime + 0.06;
    });
  });

  $effect(() => {
    const volume = $settings.volume;
    if (master && graphe) {
      master.gain.setTargetAtTime(volume * 0.7, graphe.currentTime, 0.06);
    }
  });

  // Fermeture du panneau au clic extérieur et à Échap.
  $effect(() => {
    if (!browser || !ouvert) return;
    const surClic = (evenement: MouseEvent): void => {
      const cible = evenement.target as Node | null;
      const racine = panneau?.closest('.player');
      if (racine && cible && !racine.contains(cible)) ouvert = false;
    };
    const surTouche = (evenement: KeyboardEvent): void => {
      if (evenement.key === 'Escape') ouvert = false;
    };
    window.addEventListener('pointerdown', surClic);
    window.addEventListener('keydown', surTouche);
    return () => {
      window.removeEventListener('pointerdown', surClic);
      window.removeEventListener('keydown', surTouche);
    };
  });

  function precedente(): void {
    const index = PISTES.findIndex((piste) => piste.id === $settings.piste);
    choisirPiste(PISTES[(index - 1 + PISTES.length) % PISTES.length].id);
  }

  function suivante(): void {
    const index = PISTES.findIndex((piste) => piste.id === $settings.piste);
    choisirPiste(PISTES[(index + 1) % PISTES.length].id);
  }
</script>

<div class="player">
  <button
    type="button"
    class="btn-control"
    aria-pressed={$settings.audioOn}
    aria-expanded={ouvert}
    onclick={() => {
      if (!$settings.audioOn) {
        ouvert = true;
        basculerAudio();
      } else {
        basculerAudio();
      }
    }}
    oncontextmenu={(evenement) => {
      evenement.preventDefault();
      ouvert = !ouvert;
    }}
    title="Chansonnier de l'atelier (clic droit : ouvrir le lecteur)"
  >
    <span class="wave-bars" class:on={$settings.audioOn} aria-hidden="true">
      <span></span><span></span><span></span><span></span>
    </span>
    MUSIQUE : {$settings.audioOn ? 'ON' : 'OFF'}
  </button>
  <button
    type="button"
    class="btn-caret"
    aria-label="Ouvrir le chansonnier"
    aria-expanded={ouvert}
    onclick={() => (ouvert = !ouvert)}
  >
    ▾
  </button>

  {#if ouvert}
    <div class="player-panel" bind:this={panneau} role="dialog" aria-label="Chansonnier de l'atelier">
      <header class="player-head">
        <span class="meta-mono">CHANSONNIER DE L'ATELIER</span>
        <span class="meta-mono">{$settings.audioOn ? 'EN LECTURE' : 'EN SILENCE'}</span>
      </header>

      <div class="player-tracks">
        {#each PISTES as piste (piste.id)}
          <button
            type="button"
            class="piste-row"
            class:active={$settings.piste === piste.id}
            onclick={() => changerPiste(piste.id)}
          >
            <span class="piste-icone" aria-hidden="true">
              {$settings.piste === piste.id && $settings.audioOn ? '❙❙' : '▶'}
            </span>
            <span class="piste-titres">
              <strong>{piste.titre}</strong>
              <em>{piste.sousTitre}</em>
            </span>
            <span class="piste-humeur">{piste.humeur}</span>
          </button>
        {/each}
      </div>

      <div class="transport">
        <button type="button" class="transport-btn" onclick={precedente} aria-label="Piste précédente">⏮</button>
        <button
          type="button"
          class="transport-btn principal"
          onclick={() => basculerAudio()}
          aria-label={$settings.audioOn ? 'Mettre l’ambiance en pause' : 'Lancer l’ambiance'}
        >
          {$settings.audioOn ? '❙❙' : '▶'}
        </button>
        <button type="button" class="transport-btn" onclick={suivante} aria-label="Piste suivante">⏭</button>
        <label class="volume">
          <span class="meta-mono">VOL.</span>
          <input
            type="range"
            min="0"
            max="100"
            value={Math.round($settings.volume * 100)}
            oninput={(evenement) => definirVolume(Number(evenement.currentTarget.value) / 100)}
            aria-label="Volume du chansonnier"
          />
        </label>
      </div>

      <p class="player-description">{pisteCourante.description}</p>

      {#if pisteCourante.id === 'luth' && $tirageGeneratif}
        <div class="player-tirage">
          <span class="meta-mono">TIRAGE № {String($tirageGeneratif.graine).padStart(10, '0')}</span>
          <span class="meta-mono">
            {$tirageGeneratif.profil} · {$tirageGeneratif.mode} · {$tirageGeneratif.tempo} ♩ ·
            {$tirageGeneratif.notes} notes · {$tirageGeneratif.secondes} s
          </span>
          <span class="meta-mono">NOUVEAU THÈME À CHAQUE REPRISE</span>
        </div>
      {/if}
      <p class="player-credits meta-mono">
        {pisteCourante.tonalite} · {pisteCourante.tempo} · SYNTHÈSE WEB AUDIO, AUCUN FICHIER
      </p>
    </div>
  {/if}
</div>
