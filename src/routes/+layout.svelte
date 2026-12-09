<script lang="ts">
  import '../app.css';
  import { browser } from '$app/environment';
  import { page } from '$app/state';
  import gsap from 'gsap';
  import AmbientAudioEngine from '$lib/components/AmbientAudioEngine.svelte';
  import Masthead from '$lib/components/Masthead.svelte';

  let { children } = $props();

  let progression = $state(0);
  let mainRef: HTMLElement | null = $state(null);
  let dernierChemin = '';

  // Jauge de lecture 2px sous l'en-tête.
  $effect(() => {
    if (!browser) return;
    const mesurer = (): void => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      progression = max > 0 ? (doc.scrollTop / max) * 100 : 0;
    };
    mesurer();
    window.addEventListener('scroll', mesurer, { passive: true });
    window.addEventListener('resize', mesurer);
    return () => {
      window.removeEventListener('scroll', mesurer);
      window.removeEventListener('resize', mesurer);
    };
  });

  // Transition fluide entre les pages.
  $effect(() => {
    const chemin = page.url.pathname;
    if (browser && mainRef && chemin !== dernierChemin) {
      dernierChemin = chemin;
      gsap.fromTo(
        mainRef,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', clearProps: 'transform' }
      );
    }
  });
</script>

<AmbientAudioEngine />
<div class="reading-progress" style="width: {progression}%" aria-hidden="true"></div>
<Masthead />
<main bind:this={mainRef}>
  {@render children()}
</main>
<footer class="site-footer">
  <div class="site-footer-inner">
    <span>F. FORGE § LE GUIDE DU PROGRAMMEUR</span>
    <span>100 % STATIQUE · ZÉRO COMPTE · ZÉRO SERVEUR</span>
    <span>VOL. I § TOME DES FONDATIONS</span>
  </div>
</footer>
