<script lang="ts">
  import { browser } from '$app/environment';
  import { untrack } from 'svelte';
  import { settings } from '$lib/stores/settings';

  /**
   * Synthétiseur d'ambiance 100 % Web Audio API (aucun fichier externe).
   * Bourdon grave en quinte (Ré2 / La2), notes de luth en Ré dorien,
   * bruit brun de papier/âtre. Toujours OFF au chargement (autoplay).
   */

  const GAMME_DORIEN = [146.83, 164.81, 174.61, 196.0, 220.0, 246.94, 261.63, 293.66, 440.0];

  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let delaySend: GainNode | null = null;
  let intervalle: number | null = null;
  let noteIndex = 3;

  function demarrer(): void {
    if (!browser || ctx) return;
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    void ctx.resume();

    master = ctx.createGain();
    master.gain.value = $settings.volume * 0.6;
    master.connect(ctx.destination);

    // --- Bourdon harmonique grave : Ré2 (73.42 Hz) + La2 (110 Hz), passe-bas 220 Hz.
    const passeBas = ctx.createBiquadFilter();
    passeBas.type = 'lowpass';
    passeBas.frequency.value = 220;
    passeBas.connect(master);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 73.42;
    const gain1 = ctx.createGain();
    gain1.gain.value = 0.05;
    osc1.connect(gain1);
    gain1.connect(passeBas);
    osc1.start();

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 110.0;
    const gain2 = ctx.createGain();
    gain2.gain.value = 0.028;
    osc2.connect(gain2);
    gain2.connect(passeBas);
    osc2.start();

    // --- Délai stéréo léger pour les notes de luth.
    const delai = ctx.createDelay(1.5);
    delai.delayTime.value = 0.45;
    const retour = ctx.createGain();
    retour.gain.value = 0.32;
    const filtreRetour = ctx.createBiquadFilter();
    filtreRetour.type = 'lowpass';
    filtreRetour.frequency.value = 1800;
    delai.connect(filtreRetour);
    filtreRetour.connect(retour);
    retour.connect(delai);
    delai.connect(master);
    delaySend = ctx.createGain();
    delaySend.gain.value = 0.5;
    delaySend.connect(delai);

    // --- Bruit brun (papier / âtre) filtré en passe-bande très doux.
    const duree = 2;
    const tampon = ctx.createBuffer(1, ctx.sampleRate * duree, ctx.sampleRate);
    const donnees = tampon.getChannelData(0);
    let dernier = 0;
    for (let i = 0; i < donnees.length; i += 1) {
      const blanc = Math.random() * 2 - 1;
      dernier = (dernier + 0.02 * blanc) / 1.02;
      donnees[i] = dernier * 3.5;
    }
    const sourceBruit = ctx.createBufferSource();
    sourceBruit.buffer = tampon;
    sourceBruit.loop = true;
    const passeBande = ctx.createBiquadFilter();
    passeBande.type = 'bandpass';
    passeBande.frequency.value = 500;
    passeBande.Q.value = 0.4;
    const gainBruit = ctx.createGain();
    gainBruit.gain.value = 0.018;
    sourceBruit.connect(passeBande);
    passeBande.connect(gainBruit);
    gainBruit.connect(master);
    sourceBruit.start();

    // --- Séquenceur lent de notes en Ré dorien (marche aléatoire douce).
    intervalle = window.setInterval(() => {
      if (!ctx || !master) return;
      const pas = Math.floor(Math.random() * 5) - 2;
      noteIndex = Math.min(GAMME_DORIEN.length - 1, Math.max(0, noteIndex + pas));
      const frequence = GAMME_DORIEN[noteIndex];
      const maintenant = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = frequence;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, maintenant);
      gain.gain.linearRampToValueAtTime(0.11, maintenant + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.045, maintenant + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0001, maintenant + 1.6);
      osc.connect(gain);
      // Panoramique léger : chaque note se place à gauche ou à droite du bourdon.
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.random() * 0.8 - 0.4;
      gain.connect(pan);
      pan.connect(master);
      if (delaySend) gain.connect(delaySend);
      osc.start(maintenant);
      osc.stop(maintenant + 1.7);
    }, 1500);
  }

  function arreter(): void {
    if (intervalle !== null) {
      window.clearInterval(intervalle);
      intervalle = null;
    }
    if (ctx) {
      void ctx.close();
      ctx = null;
      master = null;
      delaySend = null;
    }
  }

  $effect(() => {
    if (!browser) return;
    // `untrack` : un changement de volume ne doit pas recréer le graphe audio.
    if ($settings.audioOn) untrack(() => demarrer());
    else arreter();
    return () => arreter();
  });

  $effect(() => {
    if (master && ctx) {
      master.gain.setTargetAtTime($settings.volume * 0.6, ctx.currentTime, 0.05);
    }
  });
</script>

<!-- Moteur silencieux : aucun rendu visuel. -->
