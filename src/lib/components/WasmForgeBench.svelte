<script lang="ts">
  import { untrack } from 'svelte';
  import { marquerExerciceValide, progress } from '$lib/stores/progress';
  import { analyserCode } from '$lib/wasm/bridge';
  import type { Exercice, ResultatAnalyse } from '$lib/types/course';

  let { exercice, leconNum }: { exercice: Exercice; leconNum: number } = $props();

  let code = $state(untrack(() => exercice.codeInitial));
  let resultat = $state<ResultatAnalyse | null>(null);
  let enCours = $state(false);
  let messageXp = $state('');

  let dejaValide = $derived($progress.exercicesValides.includes(exercice.id));

  async function valider(): Promise<void> {
    enCours = true;
    messageXp = '';
    try {
      const reponse = await analyserCode(code, leconNum, exercice.regles);
      resultat = reponse;
      if (reponse.valide) {
        const attribue = marquerExerciceValide(exercice.id, reponse.xp_gagne);
        messageXp = attribue
          ? `+${reponse.xp_gagne} XP attribués par le moteur Rust.`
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
    <span class="bench-title">BANC D'ESSAI § MOTEUR DE RÈGLES RUST</span>
    <span>{exercice.id} · {exercice.regles.xp} XP</span>
  </div>
  <div class="bench-body">
    <h3 class="display-title bench-title-lecon">{exercice.titre}</h3>
    <p class="bench-consigne">{exercice.consigne}</p>

    <label class="meta-mono" for="editeur-code">Votre code Rust</label>
    <textarea
      id="editeur-code"
      class="bench-textarea"
      bind:value={code}
      spellcheck="false"
      rows="10"
      aria-label="Éditeur de code Rust"
    ></textarea>

    <div class="bench-actions">
      <button type="button" class="btn-editorial" onclick={valider} disabled={enCours}>
        {enCours ? 'Analyse en cours…' : 'Valider par le moteur Rust →'}
      </button>
      <button type="button" class="btn-quiet" onclick={reinitialiser}>Réinitialiser le code</button>
      {#if dejaValide}
        <span class="stamp-badge done">Validé ✓</span>
      {/if}
    </div>

    <ul class="bench-hints" aria-label="Indices">
      {#each exercice.indices as indice}
        <li>{indice}</li>
      {/each}
    </ul>

    {#if resultat}
      <div
        class="result-card"
        class:ok={resultat.valide}
        class:ko={!resultat.valide}
        aria-live="polite"
      >
        <p class="result-title">{resultat.titre}</p>
        <ul class="criteria-list">
          {#each resultat.criteres as critere}
            <li class:ok={critere.ok} class:ko={!critere.ok}>
              <span aria-hidden="true">{critere.ok ? '✓' : '✗'}</span> {critere.libelle}
            </li>
          {/each}
        </ul>
        <p class="result-conseil">{resultat.conseil}</p>
        <p class="result-xp">
          XP : {resultat.xp_gagne} / {exercice.regles.xp}{#if messageXp} · {messageXp}{/if}
        </p>
      </div>
    {/if}
  </div>
</div>
