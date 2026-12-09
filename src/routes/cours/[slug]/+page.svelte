<script lang="ts">
  import { base } from '$app/paths';
  import CliniqueCompilateur from '$lib/components/CliniqueCompilateur.svelte';
  import EditorialStampButton from '$lib/components/EditorialStampButton.svelte';
  import ScrollyChapter from '$lib/components/ScrollyChapter.svelte';
  import WasmForgeBench from '$lib/components/WasmForgeBench.svelte';
  import { progress } from '$lib/stores/progress';

  let { data } = $props();

  let meta = $derived(data.meta);
  let lecon = $derived(data.lecon);
  let lue = $derived($progress.chapitresLus.includes(meta.slug));
</script>

<svelte:head>
  <title>Leçon {String(meta.numero).padStart(2, '0')} · {meta.titre} — F. Forge</title>
  <meta name="description" content={meta.resume} />
</svelte:head>

<div class="page-shell">
  <header class="chapter-hero">
    <div class="meta-line">
      <span class="accent">
        VOL. {meta.tomeRomain} § LEÇON {String(meta.numero).padStart(2, '0')} / 100
      </span>
      <span>{meta.duree} de lecture · {meta.difficulte}{#if lue} · déjà estampillée{/if}</span>
    </div>
    <h1 class="display-title">
      {meta.titre} <em>({meta.sousTitre})</em>
    </h1>
    <p class="lede">{meta.resume}</p>
    <div class="chapter-facts">
      <span>Tome <strong>VOL. {meta.tomeRomain} — {meta.tomeTitre}</strong></span>
      <span>Difficulté <strong>{meta.difficulte}</strong></span>
      <span>Épreuve <strong>{meta.epreuve ? 'oui, projet complet' : 'non, leçon de concept'}</strong></span>
      <span>Moteur <strong>Rust WebAssembly</strong></span>
    </div>
  </header>

  {#if lecon}
    <section class="objectifs" aria-label="Objectifs de la leçon">
      <span class="meta-mono">CE QUE VOUS SAUREZ FAIRE</span>
      <ul>
        {#each lecon.objectifs as objectif}
          <li>{objectif}</li>
        {/each}
      </ul>
      <p class="accroche">{lecon.accroche}</p>
    </section>

    <ScrollyChapter {lecon} />

    <section class="clinique-section" aria-label="Clinique du compilateur">
      <CliniqueCompilateur clinique={lecon.clinique} />
    </section>

    <section class="bench-section" aria-label="Banc d'essai de code">
      <div class="meta-line">
        <span>ATELIER PRATIQUE</span>
        <span>validation par le moteur de règles Rust</span>
      </div>
      <WasmForgeBench exercice={lecon.exercice} leconNum={meta.numero} />
    </section>

    <EditorialStampButton slug={meta.slug} xp={lecon.exercice.regles.xp} />
  {:else}
    <section class="notice-attente" aria-label="Édition en préparation">
      <span class="notice-tampon">ÉDITION EN PRÉPARATION</span>
      <h2 class="display-title">Leçon {String(meta.numero).padStart(2, '0')} — en cours de rédaction à l'atelier.</h2>
      <p class="lede">
        Le tome {meta.tomeRomain} est déjà indexé : sa place, sa progression et ses objectifs sont
        fixés. Le texte intégral, la planche de code, la clinique du compilateur et l'exercice
        vérifié par Rust seront publiés dans la prochaine livraison éditoriale.
      </p>
      <dl class="notice-faits">
        <div><dt>Tome</dt><dd>VOL. {meta.tomeRomain} — {meta.tomeTitre}</dd></div>
        <div><dt>Difficulté</dt><dd>{meta.difficulte}</dd></div>
        <div><dt>Durée annoncée</dt><dd>{meta.duree}</dd></div>
        <div><dt>Type</dt><dd>{meta.epreuve ? 'Épreuve d’atelier' : 'Leçon de concept'}</dd></div>
      </dl>
      <p class="notice-resume">{meta.resume}</p>
      <div class="reveal">
        <a class="btn-editorial" href="{base}/sommaire">
          Explorer les leçons déjà publiées <span class="arrow" aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  {/if}

  <nav class="chapter-nav" aria-label="Navigation entre leçons">
    {#if data.precedente}
      <a class="prev" href="{base}/cours/{data.precedente.slug}">
        <span class="meta-mono">← Leçon {String(data.precedente.numero).padStart(2, '0')}</span><br />
        <span class="chapter-title">{data.precedente.titre}</span>
      </a>
    {:else}
      <span></span>
    {/if}
    {#if data.suivante}
      <a class="next" href="{base}/cours/{data.suivante.slug}">
        <span class="meta-mono">
          Leçon {String(data.suivante.numero).padStart(2, '0')} →
        </span><br />
        <span class="chapter-title">{data.suivante.titre}</span>
      </a>
    {:else}
      <a class="next" href="{base}/sommaire">
        <span class="meta-mono">Retour au sommaire →</span><br />
        <span class="chapter-title">Cursus complet — 100 leçons</span>
      </a>
    {/if}
  </nav>
</div>
