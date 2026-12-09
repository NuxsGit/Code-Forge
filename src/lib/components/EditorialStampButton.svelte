<script lang="ts">
  import { browser } from '$app/environment';
  import gsap from 'gsap';
  import { marquerChapitreLu, progress } from '$lib/stores/progress';

  let { slug, xp }: { slug: string; xp: number } = $props();

  let tamponRef: HTMLElement | null = $state(null);
  let vagueRef: HTMLElement | null = $state(null);
  let afficheTampon = $state(false);

  let dejaLu = $derived($progress.chapitresLus.includes(slug));

  function estampiller(): void {
    if (dejaLu) return;
    marquerChapitreLu(slug, xp);
    afficheTampon = true;
    if (browser && tamponRef) {
      gsap.fromTo(
        tamponRef,
        { scale: 1.8, rotation: -3, opacity: 0 },
        { scale: 1, rotation: -3, opacity: 1, duration: 0.35, ease: 'back.out(2)' }
      );
    }
    if (browser && vagueRef) {
      gsap.fromTo(
        vagueRef,
        { scale: 0.6, opacity: 0.45 },
        { scale: 1.5, opacity: 0, duration: 0.7, ease: 'power2.out' }
      );
    }
  }
</script>

<div class="stamp-section">
  <p class="meta-mono">Fin du chapitre · validation éditoriale</p>
  <p>
    Vous avez parcouru le scrollytelling, observé la mémoire et validé l'exercice.
    Estampillez ce chapitre pour le marquer comme lu et consolider votre progression.
  </p>
  {#if dejaLu || afficheTampon}
    <div class="stamp-wrap">
      <span class="stamp-vague" bind:this={vagueRef} aria-hidden="true"></span>
      <span class="stamp" bind:this={tamponRef}>LU &amp; VALIDÉ § F. FORGE</span>
    </div>
    <p class="meta-mono" style="margin-top: 1rem;">+{xp} XP crédités à votre compte de scribe</p>
  {:else}
    <button type="button" class="stamp-button" onclick={estampiller}>
      Estampiller ce chapitre (+{xp} XP)
    </button>
  {/if}
</div>
