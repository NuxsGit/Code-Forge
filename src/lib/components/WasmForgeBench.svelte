<script lang="ts">
  import { untrack } from 'svelte';
  import { marquerExerciceValide, progress } from '$lib/stores/progress';
  import { analyserCode } from '$lib/wasm/bridge';
  import type { Exercice, ResultatAnalyse } from '$lib/types/course';

  let { exercice }: { exercice: Exercice } = $props();

  let code = $state(untrack(() => exercice.codeInitial));
  let resultat = $state<ResultatAnalyse | null>(null);
  let enCours = $state(false);
  let messageXp = $state('');

  let dejaValide = $derived($progress.exercicesValides.includes(exercice.id));

  async function valider(): Promise<void> {
    enCours = true;
    messageXp = '';
    try {
      const r = await analyserCode(code, exercice.id);
      resultat = r;
      if (r.valide) {
        const attribue = marquerExerciceValide(exercice.id, r.xp_gagne);
        messageXp = attribue
          ? `+${r.xp_gagne} XP attribués par le moteur Rust.`
          : 'Exercice déjà validé : XP déjà perçus, bravo pour la révision.';
      }
    } finally {
      enCours = false;
    }
  }

  function reinitialiser(): void {
    code = exercice.codeInitial;
    resultat = null;
    messageXp = '';
  }
</script>

<div class="bench">
  <div class="bench-head">
    <span class="bench-title">BANC D'ESSAI § MOTEUR RUST WASM</span>
    <span>{exercice.id}</span>
  </div>
  <div class="bench-body">
    <h3 class="display-title" style="font-size: 1.5rem; margin-bottom: 0.5rem;">{exercice.titre}</h3>
    <p class="bench-consigne">{exercice.consigne}</p>

    <label class="meta-mono" for="editeur-code">Votre code Rust</label>
    <textarea
      id="editeur-code"
      class="bench-textarea"
      bind:value={code}
      spellcheck="false"
      rows="8"
      aria-label="Éditeur de code Rust"
    ></textarea>

    <div class="bench-actions">
      <button type="button" class="btn-editorial" onclick={valider} disabled={enCours}>
        {enCours ? 'Analyse en cours…' : 'Valider par le moteur Rust →'}
      </button>
      <button type="button" class="btn-quiet" onclick={reinitialiser}>Réinitialiser le code</button>
      {#if dejaValide}
        <span class="stamp-badge done">Exercice validé ✓</span>
      {/if}
    </div>

    <ul class="bench-hints" aria-label="Indices">
      {#each exercice.indices as indice}
        <li>{indice}</li>
      {/each}
    </ul>

    {#if resultat}
      <div class="result-card" class:ok={resultat.valide} class:ko={!resultat.valide} aria-live="polite">
        <p class="result-title">{resultat.titre}</p>
        <p class="result-diag">{resultat.diagnostic}</p>
        <p class="result-conseil">{resultat.conseil}</p>
        <p class="result-xp">
          XP : {resultat.xp_gagne} / 100{#if messageXp} · {messageXp}{/if}
        </p>
      </div>
    {/if}
  </div>
</div>
