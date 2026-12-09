<script lang="ts">
  import { untrack } from 'svelte';
  import { simulerTri } from '$lib/wasm/bridge';
  import type { AlgorithmeTri, EtapeTri } from '$lib/types/course';

  let { tailleDefaut = 12 }: { tailleDefaut?: number } = $props();

  let algo = $state<AlgorithmeTri>('bubble');
  let taille = $state(untrack(() => tailleDefaut));
  let etapes = $state<EtapeTri[]>([]);
  let index = $state(0);
  let lecture = $state(false);
  let vitesse = $state(160);
  let chargement = $state(true);

  let etapeCourante = $derived<EtapeTri | null>(
    etapes.length > 0 ? (etapes[Math.min(index, etapes.length - 1)] ?? null) : null
  );
  let progression = $derived(etapes.length > 1 ? (index / (etapes.length - 1)) * 100 : 0);

  async function charger(): Promise<void> {
    chargement = true;
    lecture = false;
    try {
      const resultat = await simulerTri(taille, algo);
      etapes = resultat;
      index = 0;
    } finally {
      chargement = false;
    }
  }

  $effect(() => {
    // Recharge quand l'algorithme ou la taille change.
    void algo;
    void taille;
    void charger();
  });

  $effect(() => {
    if (!lecture) return;
    const id = window.setInterval(() => {
      if (index < etapes.length - 1) {
        index += 1;
      } else {
        lecture = false;
      }
    }, vitesse);
    return () => window.clearInterval(id);
  });

  function classeBarre(i: number): string {
    if (!etapeCourante) return '';
    if (etapeCourante.echanges.includes(i)) return 'swap';
    if (etapeCourante.compares.includes(i)) return 'compare';
    if (etapeCourante.tries) return 'sorted';
    return '';
  }

  function libelleAlgo(a: AlgorithmeTri): string {
    if (a === 'bubble') return 'Tri à bulles';
    if (a === 'insertion') return 'Tri par insertion';
    return 'QuickSort';
  }
</script>

<div class="bench">
  <div class="bench-head">
    <span class="bench-title">BANC D'ESSAI § ALGORITHMIQUE TEMPS RÉEL</span>
    <span>RUST WASM · 60 FPS</span>
  </div>
  <div class="bench-body">
    <div class="algo-controls" role="group" aria-label="Choix de l'algorithme">
      {#each ['bubble', 'insertion', 'quick'] as a}
        <button
          type="button"
          class="algo-btn"
          class:active={algo === a}
          onclick={() => (algo = a as AlgorithmeTri)}
        >
          {libelleAlgo(a as AlgorithmeTri)}
        </button>
      {/each}
      <span class="algo-slider">
        Taille
        <input
          type="range"
          min="6"
          max="24"
          step="1"
          value={taille}
          onchange={(e) => (taille = Number(e.currentTarget.value))}
          aria-label="Taille du tableau"
        />
        {taille}
      </span>
      <span class="algo-slider">
        Vitesse
        <input
          type="range"
          min="40"
          max="400"
          step="20"
          value={vitesse}
          oninput={(e) => (vitesse = Number(e.currentTarget.value))}
          aria-label="Vitesse de lecture"
        />
      </span>
    </div>

    <div class="algo-controls" role="group" aria-label="Contrôles de lecture">
      <button
        type="button"
        class="algo-btn primary"
        onclick={() => (lecture = !lecture)}
        disabled={chargement || etapes.length === 0}
      >
        {lecture ? 'Pause' : 'Lecture'}
      </button>
      <button
        type="button"
        class="algo-btn"
        onclick={() => {
          lecture = false;
          index = Math.max(0, index - 1);
        }}
        disabled={index === 0}
      >
        ← Étape
      </button>
      <button
        type="button"
        class="algo-btn"
        onclick={() => {
          lecture = false;
          index = Math.min(etapes.length - 1, index + 1);
        }}
        disabled={index >= etapes.length - 1}
      >
        Étape →
      </button>
      <button type="button" class="algo-btn" onclick={() => void charger()}>Régénérer</button>
    </div>

    {#if chargement}
      <p class="algo-explain">Génération du tableau et enregistrement des étapes par Rust…</p>
    {:else if etapeCourante}
      <div class="algo-bars" role="img" aria-label="Visualisation du tri en cours">
        {#each etapeCourante.tableau as valeur, i}
          <div
            class="algo-bar {classeBarre(i)}"
            style="height: {Math.max(4, valeur)}%"
            title="Position {i} : {valeur}"
          ></div>
        {/each}
      </div>
      <p class="algo-explain">{etapeCourante.explication}</p>
      <div class="algo-counters">
        <span>Étape <strong>{index + 1} / {etapes.length}</strong></span>
        <span>Comparaisons <strong>{etapeCourante.comparaisons_total}</strong></span>
        <span>Échanges <strong>{etapeCourante.echanges_total}</strong></span>
        <span>État <strong>{etapeCourante.tries ? 'Trié ✓' : 'En cours…'}</strong></span>
      </div>
      <div class="algo-progress" aria-hidden="true">
        <div class="algo-progress-fill" style="width: {progression}%"></div>
      </div>
    {/if}
  </div>
</div>
