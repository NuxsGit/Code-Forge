<script lang="ts">
  import { browser } from '$app/environment';
  import { untrack } from 'svelte';
  import { base } from '$app/paths';
  import gsap from 'gsap';
  import { LECONS, TOMES, TOTAL_LECONS, trouverTome } from '$lib/data/curriculum';
  import { TOMES_PUBLIES } from '$lib/data/lecons';
  import { progress, reinitialiserProgression } from '$lib/stores/progress';
  import { statutLecon } from '$lib/utils/statut';
  import { calculerRangLocal } from '$lib/wasm/bridge';

  let conteneur: HTMLElement | null = $state(null);

  let reprise = $derived(
    LECONS.find((lecon) => !$progress.chapitresLus.includes(lecon.slug)) ?? LECONS[0]
  );
  let tomeActif = $state(untrack(() => reprise.tome));
  let tomeCourant = $derived(trouverTome(tomeActif) ?? TOMES[0]);
  let rangInfo = $derived(calculerRangLocal($progress.xp));
  let lues = $derived($progress.chapitresLus.length);
  let leconsPubliees = $derived(
    LECONS.filter((lecon) => TOMES_PUBLIES.includes(lecon.tome)).length
  );

  function luesDans(numeroTome: number): number {
    return TOMES[numeroTome - 1].lecons.filter((lecon) =>
      $progress.chapitresLus.includes(lecon.slug)
    ).length;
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
      gsap.fromTo(
        '.reveal',
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.07 }
      );
    }, conteneur);
    return () => ctx.revert();
  });
</script>

<svelte:head>
  <title>F. Forge — Le Guide du Programmeur · 100 leçons de Rust</title>
  <meta
    name="description"
    content="Cursus francophone interactif de Rust : 10 tomes, 100 leçons, du bit au WebAssembly. Exercices vérifiés par un moteur Rust WASM, schémas mémoire, clinique du compilateur."
  />
</svelte:head>

<div class="page-shell" bind:this={conteneur}>
  <hr class="rule-h" />

  <div class="home-grid">
    <section class="home-left" aria-label="Leçon vedette">
      <div class="meta-line reveal">
        <span class="accent">ACTUELLEMENT EN COURS</span>
        <span>N° {String(reprise.numero).padStart(2, '0')} sur {TOTAL_LECONS} · accès libre sans compte</span>
      </div>

      <h1 class="display-title hero-title reveal">
        Comprendre la Machine <em>depuis le Métal.</em>
      </h1>

      <p class="lede hero-lede reveal">
        Cent leçons pour aller du premier bit jusqu'à la machine virtuelle : dix tomes, chacun
        fermé par une épreuve d'atelier. Chaque notion est d'abord montrée dans la RAM, puis
        écrite en Rust, puis validée par un moteur WebAssembly compilé depuis ce dépôt — sans
        compte, sans serveur, sans dépendance payante.
      </p>

      <div class="reveal">
        <a class="btn-editorial" href="{base}/cours/{reprise.slug}">
          {lues === 0 ? 'Commencer la lecture' : 'Reprendre la lecture'} — Leçon
          {String(reprise.numero).padStart(2, '0')}
          <span class="arrow" aria-hidden="true">→</span>
        </a>
      </div>

      <p class="hero-secondary reveal">
        {reprise.tomeTitre} · <em>{reprise.titre}</em> — {reprise.resume}
      </p>

      <div class="home-stats reveal">
        <div><span class="stat-number">{leconsPubliees}</span><span class="meta-mono">leçons rédigées</span></div>
        <div><span class="stat-number">{TOTAL_LECONS}</span><span class="meta-mono">leçons au programme</span></div>
        <div><span class="stat-number">10</span><span class="meta-mono">tomes, 10 épreuves</span></div>
      </div>
    </section>

    <aside class="home-right" aria-label="Sommaire du tome">
      <div class="sommaire-head reveal">
        <span class="meta-mono">SOMMAIRE DU TOME</span>
        <span class="italic-note">dix leçons, une épreuve</span>
      </div>

      <div class="tome-chips" role="tablist" aria-label="Choisir un tome">
        {#each TOMES as tome}
          <button
            type="button"
            role="tab"
            class="tome-chip"
            class:active={tomeActif === tome.numero}
            aria-selected={tomeActif === tome.numero}
            onclick={() => (tomeActif = tome.numero)}
          >
            {tome.romain}
          </button>
        {/each}
      </div>

      <div class="tome-caption reveal">
        <span class="meta-mono">VOL. {tomeCourant.romain}</span>
        <span class="chapter-title">{tomeCourant.titre}</span>
        <p>{tomeCourant.description}</p>
      </div>

      <div>
        {#each tomeCourant.lecons as lecon}
          {@const statut = statutLecon(lecon, $progress.chapitresLus, reprise.slug)}
          <a class="chapter-row reveal" href="{base}/cours/{lecon.slug}">
            <span class="chapter-num">{String(lecon.numero).padStart(2, '0')}</span>
            <span>
              <span class="chapter-title">{lecon.titre}</span>
              <span class="chapter-theme">({lecon.sousTitre})</span>
              {#if lecon.epreuve}<span class="epreuve-tag">ÉPREUVE</span>{/if}
            </span>
            <span class="stamp-badge {statut.classe}">{statut.libelle}</span>
          </a>
        {/each}
      </div>

      <a class="sommaire-link" href="{base}/sommaire">
        Voir les {TOTAL_LECONS} leçons du cursus <span aria-hidden="true">→</span>
      </a>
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
        <div class="big">{lues} / {TOTAL_LECONS}</div>
        <div class="meta-mono">leçons estampillées comme lues</div>
      </div>
      <div class="progression-stat reveal">
        <div class="big">{$progress.exercicesValides.length}</div>
        <div class="meta-mono">exercices validés par le moteur Rust</div>
      </div>
    </div>
    <button type="button" class="btn-quiet reveal" onclick={reinitialiserProgression}>
      Réinitialiser la progression
    </button>
  </section>

  <section class="tomes-band" aria-label="Les dix tomes du cursus">
    <div class="meta-line reveal">
      <span>LES DIX TOMES DU CURSUS</span>
      <span>du métal à la machine virtuelle</span>
    </div>
    <div class="tomes-grid">
      {#each TOMES as tome}
        <button
          type="button"
          class="tome-card reveal"
          class:active={tomeActif === tome.numero}
          onclick={() => (tomeActif = tome.numero)}
        >
          <span class="tome-romain">VOL. {tome.romain}</span>
          <span class="tome-titre">{tome.titre}</span>
          <span class="tome-meta">
            {luesDans(tome.numero)}/10 lues{#if !TOMES_PUBLIES.includes(tome.numero)} · en rédaction{/if}
          </span>
        </button>
      {/each}
    </div>
  </section>
</div>
