<script lang="ts">
  import { fly } from 'svelte/transition';
  import { simulerMemoire } from '$lib/wasm/bridge';
  import type { EtatMemoire } from '$lib/types/course';

  let { etape }: { etape: number } = $props();

  let etat = $state<EtatMemoire | null>(null);
  let erreur = $state('');

  $effect(() => {
    let annule = false;
    (async () => {
      try {
        const resultat = await simulerMemoire(etape);
        if (!annule) {
          etat = resultat;
          erreur = '';
        }
      } catch {
        if (!annule) erreur = 'Moteur mémoire indisponible.';
      }
    })();
    return () => {
      annule = true;
    };
  });
</script>

<div class="memory-schematic" aria-live="polite">
  <div class="memory-head">
    <strong>SCHÉMA MÉMOIRE § STACK / HEAP</strong> — étape {etape} / 7
  </div>
  {#if erreur}
    <p class="memory-desc">{erreur}</p>
  {:else if etat}
    <p class="memory-desc">{etat.titre} — {etat.description}</p>
    <div class="memory-cols">
      <div class="mem-col">
        <div class="mem-col-title">PILE · STACK · 0x7ff0…</div>
        {#if etat.stack.length === 0}
          <p class="mem-empty">Pile vide.</p>
        {:else}
          {#each etat.stack as bloc (bloc.nom + bloc.adresse)}
            <div class="mem-block" in:fly={{ y: 10, duration: 300 }}>
              <span class="mem-name">{bloc.nom}</span>
              <span class="mem-addr"> {bloc.adresse}</span>
              <div class="mem-meta">{bloc.type} · {bloc.taille_octets} octets</div>
              <div class="mem-val">{bloc.valeur}</div>
            </div>
          {/each}
        {/if}
      </div>
      <div class="mem-col">
        <div class="mem-col-title">TAS · HEAP · 0x55a0…</div>
        {#if etat.heap.length === 0}
          <p class="mem-empty">Tas vide.</p>
        {:else}
          {#each etat.heap as bloc (bloc.nom + bloc.adresse)}
            <div class="mem-block" in:fly={{ y: 10, duration: 300 }}>
              <span class="mem-name">{bloc.nom}</span>
              <span class="mem-addr"> {bloc.adresse}</span>
              <div class="mem-meta">{bloc.type} · {bloc.taille_octets} octets</div>
              <div class="mem-val">{bloc.valeur}</div>
            </div>
          {/each}
        {/if}
      </div>
    </div>
    {#if etat.pointeurs.length > 0}
      <div class="memory-pointers">
        POINTEURS :
        {#each etat.pointeurs as p, i (p.de + p.vers)}
          <span class="ptr">{p.de} → {p.vers}</span>{#if i < etat.pointeurs.length - 1} · {/if}
        {/each}
      </div>
    {/if}
  {:else}
    <p class="memory-desc">Chargement du schéma mémoire par le moteur Rust…</p>
  {/if}
</div>
