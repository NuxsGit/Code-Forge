<script lang="ts">
  import { page } from '$app/state';
  import { base } from '$app/paths';

  const statut = $derived(page.status ?? 404);
  const chemin = $derived(page.url.pathname);
  const introuvable = $derived(statut === 404);
  const message = $derived(page.error?.message ?? '');

  const titre = $derived(introuvable ? 'Cette page n’est pas au sommaire.' : 'L’encre s’est renversée.');
  const chapeau = $derived(
    introuvable
      ? 'La notice demandée n’existe pas — ou pas encore. Les cent leçons du cursus sont pourtant toutes reliées : reprenez par le sommaire général, ou retournez à la Une.'
      : 'Une erreur inattendue a interrompu la composition de cette page. Le reste de la publication est intact : revenez à la Une ou consultez le sommaire.'
  );
</script>

<svelte:head>
  <title>{statut} · {introuvable ? 'Notice introuvable' : 'Erreur'} — F. Forge</title>
  <meta name="description" content="Page introuvable — F. Forge, Le Guide du Programmeur." />
  <meta name="robots" content="noindex" />
</svelte:head>

<div class="page-shell erreur-page">
  <hr class="rule-h" />

  <div class="meta-line">
    <span class="meta-mono">ERREUR {statut}</span>
    <span class="meta-mono">F. FORGE · GUIDE DU PROGRAMMEUR</span>
    <span class="meta-mono">{chemin}</span>
  </div>

  <h1 class="display-title">{titre}</h1>
  <p class="hero-lede">{chapeau}</p>

  {#if message}
    <p class="erreur-message meta-mono">{message}</p>
  {/if}

  <div class="erreur-actions">
    <a class="btn-editorial" href="{base}/">RETOUR À LA UNE</a>
    <a class="btn-editorial btn-quiet" href="{base}/sommaire">SOMMAIRE GÉNÉRAL</a>
    <a class="btn-editorial btn-quiet" href="{base}/cours/01-comment-pense-un-ordinateur">
      REPRENDRE AU TOME I
    </a>
  </div>

  <hr class="rule-h" />
  <p class="meta-mono erreur-note">
    Cent leçons, dix tomes : si l’adresse vous semble juste, la notice correspondante est peut-être
    encore en préparation.
  </p>
</div>
