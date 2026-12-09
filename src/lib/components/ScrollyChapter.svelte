<script lang="ts">
  import { browser } from '$app/environment';
  import gsap from 'gsap';
  import { ScrollTrigger } from 'gsap/ScrollTrigger';
  import MemorySchematic from '$lib/components/MemorySchematic.svelte';
  import type { Chapter } from '$lib/types/course';

  if (browser) gsap.registerPlugin(ScrollTrigger);

  let { chapter }: { chapter: Chapter } = $props();

  let conteneur: HTMLElement | null = $state(null);
  let lignesActives = $state('1-4');
  let etapeMemoire = $state(0);

  function ligneActive(n: number): boolean {
    return lignesActives.split(',').some((partie) => {
      const p = partie.trim();
      if (p.includes('-')) {
        const [a, b] = p.split('-').map(Number);
        return n >= a && n <= b;
      }
      return n === Number(p);
    });
  }

  function activer(bloc: HTMLElement): void {
    lignesActives = bloc.dataset.highlightLines ?? '1-4';
    etapeMemoire = Number(bloc.dataset.memoryStep ?? 0);
  }

  $effect(() => {
    if (!browser || !conteneur) return;
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const blocs = conteneur?.querySelectorAll('.narrative-block') ?? [];
      blocs.forEach((bloc) => {
        const el = bloc as HTMLElement;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => activer(el),
          onEnterBack: () => activer(el)
        });
      });

      // Remplissage de la règle graduée au scroll (scrub 0.4).
      const remplissage = conteneur?.querySelector('.ruler-fill') as HTMLElement | null;
      if (remplissage && !reduit) {
        gsap.fromTo(
          remplissage,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            transformOrigin: 'top',
            scrollTrigger: {
              trigger: conteneur,
              start: 'top 70%',
              end: 'bottom 40%',
              scrub: 0.4
            }
          }
        );
      } else if (remplissage) {
        remplissage.style.transform = 'scaleY(1)';
      }

      // Illumination des repères § I … § IV.
      const marqueurs = conteneur?.querySelectorAll('.ruler-marker') ?? [];
      marqueurs.forEach((m) => {
        const el = m as HTMLElement;
        const cible = el.dataset.section ? document.getElementById(el.dataset.section) : null;
        if (!cible) return;
        ScrollTrigger.create({
          trigger: cible,
          start: 'top 55%',
          onEnter: () => el.classList.add('lit'),
          onEnterBack: () => el.classList.add('lit'),
          onLeaveBack: () => el.classList.remove('lit')
        });
      });
    }, conteneur);
    return () => ctx.revert();
  });
</script>

<section class="scrolly" bind:this={conteneur} aria-label="Scrollytelling du chapitre">
  <div class="narrative">
    <div class="ruler" aria-hidden="true">
      <div class="ruler-fill"></div>
      {#each chapter.sections as section, i}
        <span
          class="ruler-marker"
          data-section={section.id}
          style="top: {12 + i * 22}%"
        >
          {section.numero}
        </span>
      {/each}
    </div>

    {#each chapter.sections as section, i}
      <article
        class="narrative-block"
        id={section.id}
        data-highlight-lines={section.highlightLines}
        data-memory-step={section.memoryStep}
      >
        <span class="section-num">{section.numero} · {chapter.titre}</span>
        <h3>{section.titre}</h3>
        {#each section.paragraphes as paragraphe, j}
          <p class:lede={i === 0 && j === 0}>{paragraphe}</p>
        {/each}
      </article>
    {/each}
  </div>

  <div class="plate-col">
    <div class="plate-sticky">
      <div class="plate">
        <div class="plate-head">
          <span class="plate-title">{chapter.codeTitle}</span>
          <span>CHAP. {chapter.numero}</span>
        </div>
        <div class="code-lines" role="img" aria-label="Planche de code du chapitre">
          {#each chapter.codeLines as ligne, i}
            <div class="code-line" class:active={ligneActive(i + 1)}>
              <span class="ln">{i + 1}</span><span>{ligne}</span>
            </div>
          {/each}
        </div>
      </div>
      <MemorySchematic etape={etapeMemoire} />
    </div>
  </div>
</section>
