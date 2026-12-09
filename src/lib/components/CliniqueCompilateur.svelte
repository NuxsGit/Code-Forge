<script lang="ts">
  import type { CliniqueCompilateur } from '$lib/types/course';

  let { clinique }: { clinique: CliniqueCompilateur } = $props();

  /** Une panique vient du binaire ; les autres sorties viennent de rustc. */
  const estPanique = $derived(clinique.erreur.startsWith("thread 'main' panicked"));
  const codeErreur = $derived(/error\[E\d{4}\]/.exec(clinique.erreur)?.[0] ?? null);
  const enteteSortie = $derived(estPanique ? 'SORTIE DU BINAIRE' : 'SORTIE DE RUSTC');
  const etiquetteMeta = $derived(
    codeErreur ?? (estPanique ? 'panique à l’exécution' : 'diagnostic rustc')
  );
  const question = $derived(
    estPanique ? 'Pourquoi le programme meurt.' : 'Pourquoi le compilateur refuse.'
  );

  function lignes(texte: string): string[] {
    return texte.split('\n');
  }
</script>

<aside class="clinique" aria-label="Clinique du compilateur">
  <header class="clinique-head">
    <span class="clinique-tampon">CLINIQUE DU COMPILATEUR</span>
    <span class="meta-mono">{etiquetteMeta}</span>
  </header>

  <h3 class="clinique-titre">{clinique.titre}</h3>

  <div class="clinique-grid">
    <div class="plate clinique-plate">
      <div class="plate-head">
        <span class="plate-title">CODE FAUTIF</span>
        <span>REPRODUIT TEL QUEL</span>
      </div>
      <div class="code-lines">
        {#each lignes(clinique.codeFaux) as ligne, i}
          <div class="code-line"><span class="ln">{i + 1}</span><span>{ligne || ' '}</span></div>
        {/each}
      </div>
    </div>

    <div class="clinique-diagnostic">
      <div class="terminal-head meta-mono">{enteteSortie}</div>
      <div class="code-lines terminal">
        {#each lignes(clinique.erreur) as ligne}
          <div class="code-line"><span>{ligne || ' '}</span></div>
        {/each}
      </div>
    </div>
  </div>

  <div class="clinique-notes">
    <p><strong>{question}</strong> {clinique.explication}</p>
    <p class="clinique-correction">
      <strong>Correction.</strong> {clinique.correction}
    </p>
  </div>
</aside>
