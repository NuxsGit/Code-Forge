<script lang="ts">
  import { browser } from '$app/environment';
  import gsap from 'gsap';
  import { ScrollTrigger } from 'gsap/ScrollTrigger';
  import MemorySchematic from '$lib/components/MemorySchematic.svelte';
  import type { Lecon } from '$lib/types/course';

  if (browser) gsap.registerPlugin(ScrollTrigger);

  let { lecon }: { lecon: Lecon } = $props();

  let conteneur: HTMLElement | null = $state(null);
  let lignesActives = $state('1-4');
  let etapeMemoire = $state(0);

  let aMemoire = $derived(
    lecon.sections.some(
      (section) => typeof section.memoryStep === 'number' && (section.memoryStep ?? 0) > 0
    )
  );

  function ligneActive(numero: number): boolean {
    return lignesActives.split(',').some((partie) => {
      const morceau = partie.trim();
      if (morceau.includes('-')) {
        const [debut, fin] = morceau.split('-').map(Number);
        return numero >= debut && numero <= fin;
      }
      return numero === Number(morceau);
    });
  }

  function activer(bloc: HTMLElement): void {
    lignesActives = bloc.dataset.highlightLines ?? '1-4';
    const etape = bloc.dataset.memoryStep;
    if (etape !== undefined) etapeMemoire = Number(etape);
  }

  $effect(() => {
    if (!browser || !conteneur) return;
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const blocs = conteneur?.querySelectorAll('.narrative-block') ?? [];
      blocs.forEach((bloc) => {
        const element = bloc as HTMLElement;
        ScrollTrigger.create({
          trigger: element,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => activer(element),
          onEnterBack: () => activer(element)
        });
      });

      // Remplissage de la règle graduée SVG au scroll (scrub 0.4).
      const encre = conteneur?.querySelector('.ruler-ink') as SVGLineElement | null;
      if (encre && !reduit) {
        gsap.fromTo(
          encre,
          { strokeDashoffset: 1000 },
          {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: conteneur,
              start: 'top 70%',
              end: 'bottom 40%',
              scrub: 0.4
            }
          }
        );
      } else if (encre) {
        encre.style.strokeDashoffset = '0';
      }

      // Illumination des repères § I … § IV.
      const marqueurs = conteneur?.querySelectorAll('.ruler-marker') ?? [];
      marqueurs.forEach((marqueur) => {
        const element = marqueur as HTMLElement;
        const cible = element.dataset.section
          ? conteneur?.querySelector(`#${element.dataset.section}`)
          : null;
        if (!cible) return;
        ScrollTrigger.create({
          trigger: cible,
          start: 'top 55%',
          onEnter: () => element.classList.add('lit'),
          onEnterBack: () => element.classList.add('lit'),
          onLeaveBack: () => element.classList.remove('lit')
        });
      });
    }, conteneur);
    return () => ctx.revert();
  });

  const riche = (texte: string): string[] => texte.split('`');
</script>

<section class="scrolly" bind:this={conteneur} aria-label="Scrollytelling de la leçon">
  <div class="narrative">
    <div class="ruler" aria-hidden="true">
      <svg class="ruler-svg" viewBox="0 0 12 1000" preserveAspectRatio="none" focusable="false">
        <line class="ruler-rail" x1="1" y1="0" x2="1" y2="1000" vector-effect="non-scaling-stroke" />
        {#each Array.from({ length: 51 }, (_valeur, i) => i) as graduation}
          <line
            class="ruler-tick"
            x1="1"
            y1={graduation * 20}
            x2={graduation % 5 === 0 ? 9 : 4}
            y2={graduation * 20}
            vector-effect="non-scaling-stroke"
          />
        {/each}
        <line
          class="ruler-ink"
          x1="1"
          y1="0"
          x2="1"
          y2="1000"
          pathLength="1000"
          vector-effect="non-scaling-stroke"
        />
      </svg>
      {#each lecon.sections as section, i}
        <span class="ruler-marker" data-section={section.id} style="top: {10 + i * 21}%">
          {section.numero}
        </span>
      {/each}
    </div>

    {#each lecon.sections as section, i}
      <article
        class="narrative-block"
        id={section.id}
        data-highlight-lines={section.highlightLines}
        data-memory-step={section.memoryStep ?? ''}
      >
        <span class="section-num">{section.numero} · {lecon.titre}</span>
        <h3>{section.titre}</h3>
        {#each section.paragraphes as paragraphe, j}
          <p class:lede={i === 0 && j === 0}>
            {#each riche(paragraphe) as morceau, k}
              {#if k % 2 === 1}<code class="inline-code">{morceau}</code>{:else}{morceau}{/if}
            {/each}
          </p>
        {/each}
      </article>
    {/each}
  </div>

  <div class="plate-col">
    <div class="plate-sticky">
      <div class="plate">
        <div class="plate-head">
          <span class="plate-title">{lecon.codeTitle}</span>
          <span>LEÇON {String(lecon.numero).padStart(2, '0')}</span>
        </div>
        <div class="code-lines" role="img" aria-label="Planche de code de la leçon">
          {#each lecon.codeLines as ligne, i}
            <div class="code-line" class:active={ligneActive(i + 1)}>
              <span class="ln">{i + 1}</span><span>{ligne || ' '}</span>
            </div>
          {/each}
        </div>
      </div>
      {#if aMemoire}
        <MemorySchematic etape={etapeMemoire} />
      {/if}
    </div>
  </div>
</section>
