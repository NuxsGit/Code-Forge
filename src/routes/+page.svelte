<script lang="ts">
  import { browser } from '$app/environment';
  import { base } from '$app/paths';
  import gsap from 'gsap';
  import { COURSES } from '$lib/data/courses';
  import { progress, reinitialiserProgression } from '$lib/stores/progress';
  import { calculerRangLocal } from '$lib/wasm/bridge';

  let conteneur: HTMLElement | null = $state(null);

  let chapitreVedette = $derived(
    COURSES.find((c) => !$progress.chapitresLus.includes(c.slug)) ?? COURSES[0]
  );
  let rangInfo = $derived(calculerRangLocal($progress.xp));
  let nbLus = $derived($progress.chapitresLus.length);

  function statut(slug: string): { libelle: string; classe: string } {
    if ($progress.chapitresLus.includes(slug)) return { libelle: 'LU ✓', classe: 'done' };
    if (slug === chapitreVedette.slug) return { libelle: 'EN COURS', classe: 'current' };
    return { libelle: 'À VENIR', classe: '' };
  }

  // Chorégraphie d'ouverture : filets tracés, titres révélés en cascade.
  $effect(() => {
    if (!browser || !conteneur) return;
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduit) return;
    const ctx = gsap.context(() => {
      if (conteneur?.querySelector('.rule-h')) {
        gsap.fromTo(
          '.rule-h',
          { scaleX: 0 },
          { scaleX: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08, transformOrigin: 'left' }
        );
      }
      if (conteneur?.querySelector('.rule-v')) {
        gsap.fromTo(
          '.rule-v',
          { scaleY: 0 },
          { scaleY: 1, duration: 0.9, ease: 'power3.out', transformOrigin: 'top' }
        );
      }
      gsap.fromTo(
        '.reveal',
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.08 }
      );
    }, conteneur);
    return () => ctx.revert();
  });
</script>

<svelte:head>
  <title>F. Forge — Le Guide du Programmeur</title>
  <meta
    name="description"
    content="Publication interactive pour les programmeurs : architecture mémoire, logique, structures et algorithmes, expliqués par la visualisation et un moteur Rust WebAssembly."
  />
</svelte:head>

<div class="page-shell" bind:this={conteneur}>
  <hr class="rule-h" />
  <div class="home-grid">
    <section class="home-left" aria-label="Chapitre vedette">
      <div class="meta-line reveal">
        <span class="accent">ACTUELLEMENT EN COURS</span>
        <span>N° {chapitreVedette.numeroArabe} sur 4 · accès libre sans compte</span>
      </div>
      <h1 class="display-title hero-title reveal">
        Comprendre la Machine <em>depuis le Métal.</em>
      </h1>
      <p class="lede hero-lede reveal">
        Ce guide enseigne l'architecture mémoire, la logique et les algorithmes par la
        visualisation interactive et un moteur Rust compilé dans le navigateur. Quatre chapitres,
        un parcours : de la Pile et du Tas jusqu'au QuickSort, chaque notion est montrée, animée
        et validée par votre propre code.
      </p>
      <div class="reveal">
        <a class="btn-editorial" href="{base}/cours/{chapitreVedette.slug}">
          Commencer la lecture — Chapitre {chapitreVedette.numero}
          <span class="arrow" aria-hidden="true">→</span>
        </a>
      </div>
      <p class="hero-secondary reveal">
        ou reprenez où vous étiez :
        <a href="{base}/cours/{chapitreVedette.slug}">
          Ch. {chapitreVedette.numeroArabe} · {chapitreVedette.titre} ({chapitreVedette.theme})
        </a>
      </p>
    </section>

    <aside class="home-right" aria-label="Sommaire du tome">
      <div class="sommaire-head reveal">
        <span class="meta-mono">SOMMAIRE DU TOME</span>
        <span class="italic-note">quatre chapitres, un parcours</span>
      </div>
      <div>
        {#each COURSES as chapitre}
          {@const st = statut(chapitre.slug)}
          <a class="chapter-row reveal" href="{base}/cours/{chapitre.slug}">
            <span class="chapter-num">CHAP. {chapitre.numero}</span>
            <span>
              <span class="chapter-title">
                Ch. {chapitre.numeroArabe} · {chapitre.titre}
              </span>
              <span class="chapter-theme">({chapitre.theme})</span>
            </span>
            <span class="stamp-badge {st.classe}">{st.libelle}</span>
          </a>
        {/each}
      </div>
    </aside>
  </div>

  <section class="progression-block" id="progression" aria-label="Votre progression">
    <div class="meta-line reveal">
      <span>VOTRE PROGRESSION DE SCRIBE</span>
      <span>RANG : {rangInfo.rang} · NIVEAU {rangInfo.niveau} / 5</span>
    </div>
    <div class="progression-grid">
      <div class="progression-stat reveal">
        <div class="big">{$progress.xp} XP</div>
        <div class="meta-mono">
          {#if rangInfo.xp_restant > 0}
            encore {rangInfo.xp_restant} XP vers {rangInfo.prochain_rang}
          {:else}
            rang maximal atteint
          {/if}
        </div>
        <div class="progression-bar" aria-hidden="true">
          <div class="progression-bar-fill" style="width: {rangInfo.pourcentage}%"></div>
        </div>
      </div>
      <div class="progression-stat reveal">
        <div class="big">{nbLus} / 4</div>
        <div class="meta-mono">chapitres estampillés comme lus</div>
      </div>
      <div class="progression-stat reveal">
        <div class="big">{$progress.exercicesValides.length} / 4</div>
        <div class="meta-mono">exercices validés par le moteur Rust</div>
      </div>
    </div>
    <button type="button" class="btn-quiet reveal" onclick={reinitialiserProgression}>
      Réinitialiser la progression
    </button>
  </section>
</div>
