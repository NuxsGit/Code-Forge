<script lang="ts">
  import { base } from '$app/paths';
  import AlgoBench from '$lib/components/AlgoBench.svelte';
  import EditorialStampButton from '$lib/components/EditorialStampButton.svelte';
  import ScrollyChapter from '$lib/components/ScrollyChapter.svelte';
  import WasmForgeBench from '$lib/components/WasmForgeBench.svelte';
  import { COURSES } from '$lib/data/courses';

  let { data } = $props();
  let chapitre = $derived(data.chapitre);

  let index = $derived(COURSES.findIndex((c) => c.slug === chapitre.slug));
  let precedent = $derived(index > 0 ? COURSES[index - 1] : null);
  let suivant = $derived(index >= 0 && index < COURSES.length - 1 ? COURSES[index + 1] : null);
</script>

<svelte:head>
  <title>Ch. {chapitre.numeroArabe} · {chapitre.titre} — F. Forge</title>
  <meta name="description" content={chapitre.resume} />
</svelte:head>

<div class="page-shell">
  <header class="chapter-hero">
    <div class="meta-line">
      <span class="accent">CHAP. {chapitre.numero} · TOME DES FONDATIONS</span>
      <span>{chapitre.dureeLecture} de lecture · {chapitre.xp} XP à l'estampille</span>
    </div>
    <h1 class="display-title">
      Ch. {chapitre.numeroArabe} · {chapitre.titre} <em>({chapitre.theme})</em>
    </h1>
    <p class="lede">{chapitre.accroche}</p>
    <div class="chapter-facts">
      <span>Thème <strong>{chapitre.theme}</strong></span>
      <span>Exercice <strong>{chapitre.exercice.id}</strong></span>
      <span>Moteur <strong>Rust WebAssembly</strong></span>
      <span>Accès <strong>libre, sans compte</strong></span>
    </div>
  </header>

  <ScrollyChapter chapter={chapitre} />

  <section class="bench-section" aria-label="Banc d'essai de code">
    <div class="meta-line">
      <span>ATELIER PRATIQUE</span>
      <span>validation en temps réel par Rust</span>
    </div>
    <WasmForgeBench exercice={chapitre.exercice} />
  </section>

  {#if chapitre.slug === 'forge-algorithmes'}
    <section class="bench-section" aria-label="Banc d'essai algorithmique">
      <div class="meta-line">
        <span>ATELIER ALGORITHMIQUE</span>
        <span>trois tris, exécutés pas à pas</span>
      </div>
      <AlgoBench />
    </section>
  {/if}

  <EditorialStampButton slug={chapitre.slug} xp={chapitre.xp} />

  <nav class="chapter-nav" aria-label="Navigation entre chapitres">
    {#if precedent}
      <a class="prev" href="{base}/cours/{precedent.slug}">
        <span class="meta-mono">← Chapitre précédent</span><br />
        <span class="chapter-title">Ch. {precedent.numeroArabe} · {precedent.titre}</span>
      </a>
    {:else}
      <span></span>
    {/if}
    {#if suivant}
      <a class="next" href="{base}/cours/{suivant.slug}">
        <span class="meta-mono">Chapitre suivant →</span><br />
        <span class="chapter-title">Ch. {suivant.numeroArabe} · {suivant.titre}</span>
      </a>
    {:else}
      <a class="next" href="{base}/">
        <span class="meta-mono">Retour au sommaire →</span><br />
        <span class="chapter-title">Tome des Fondations — terminé</span>
      </a>
    {/if}
  </nav>
</div>
