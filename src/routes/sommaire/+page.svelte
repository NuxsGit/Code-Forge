<script lang="ts">
  import { base } from '$app/paths';
  import { LECONS, TOMES, TOTAL_LECONS, rechercherLecons } from '$lib/data/curriculum';
  import { TOMES_PUBLIES } from '$lib/data/lecons';
  import { progress } from '$lib/stores/progress';
  import { statutLecon } from '$lib/utils/statut';

  let requete = $state('');
  let tomeFiltre = $state<number | 0>(0);

  let reprise = $derived(
    LECONS.find((lecon) => !$progress.chapitresLus.includes(lecon.slug)) ?? LECONS[0]
  );
  let resultats = $derived(rechercherLecons(requete));
  let filtrees = $derived(
    tomeFiltre === 0 ? resultats : resultats.filter((lecon) => lecon.tome === tomeFiltre)
  );
  let groupes = $derived(
    TOMES.map((tome) => ({
      tome,
      lecons: filtrees.filter((lecon) => lecon.tome === tome.numero)
    })).filter((groupe) => groupe.lecons.length > 0)
  );
  let lues = $derived($progress.chapitresLus.length);
</script>

<svelte:head>
  <title>Sommaire général · 100 leçons de Rust — F. Forge</title>
  <meta
    name="description"
    content="Les cent leçons du cursus F. Forge, classées par tome : fondations, ownership, structures, erreurs, collections, génériques, lifetimes, concurrence, async et unsafe."
  />
</svelte:head>

<div class="page-shell">
  <header class="sommaire-hero">
    <div class="meta-line">
      <span class="accent">SOMMAIRE GÉNÉRAL</span>
      <span>{TOTAL_LECONS} leçons · {TOMES_PUBLIES.length} tomes rédigés · accès libre</span>
    </div>
    <h1 class="display-title">Le cursus complet, <em>tome par tome.</em></h1>
    <p class="lede">
      Dix volumes, dix épreuves d'atelier, cent leçons ordonnées du bit au bytecode. Filtrez par
      volume ou cherchez un sujet — ownership, lifetimes, Mutex, tokio, unsafe — et reprenez là
      où votre progression vous a laissé.
    </p>
  </header>

  <div class="sommaire-tools">
    <label class="search-field">
      <span class="meta-mono">RECHERCHE INSTANTANÉE</span>
      <input
        type="search"
        bind:value={requete}
        placeholder="ownership, itérateur, mutex, unsafe…"
        aria-label="Rechercher une leçon"
      />
      {#if requete.length > 0}
        <button type="button" class="search-clear" onclick={() => (requete = '')} aria-label="Effacer la recherche">
          ×
        </button>
      {/if}
    </label>

    <div class="tome-tabs" role="tablist" aria-label="Filtrer par tome">
      <button
        type="button"
        role="tab"
        class="tome-chip wide"
        class:active={tomeFiltre === 0}
        aria-selected={tomeFiltre === 0}
        onclick={() => (tomeFiltre = 0)}
      >
        TOUS
      </button>
      {#each TOMES as tome}
        <button
          type="button"
          role="tab"
          class="tome-chip"
          class:active={tomeFiltre === tome.numero}
          aria-selected={tomeFiltre === tome.numero}
          onclick={() => (tomeFiltre = tome.numero)}
          title="VOL. {tome.romain} — {tome.titre}"
        >
          {tome.romain}
        </button>
      {/each}
    </div>

    <p class="sommaire-count" aria-live="polite">
      {filtrees.length} leçon{filtrees.length > 1 ? 's' : ''} affichée{filtrees.length > 1 ? 's' : ''}
      {#if requete.length > 0} pour « {requete} »{/if} · {lues} lue{lues > 1 ? 's' : ''}
    </p>
  </div>

  {#if groupes.length === 0}
    <div class="empty-state">
      <p class="display-title">Aucune leçon ne correspond à « {requete} ».</p>
      <p class="lede">Essayez un terme plus court : « vec », « trait », « thread », « result ».</p>
      <button type="button" class="btn-quiet" onclick={() => { requete = ''; tomeFiltre = 0; }}>
        Réinitialiser la recherche
      </button>
    </div>
  {:else}
    {#each groupes as groupe (groupe.tome.numero)}
      <section class="tome-section" aria-label="VOL. {groupe.tome.romain} — {groupe.tome.titre}">
        <header class="tome-head">
          <div>
            <span class="meta-mono">VOL. {groupe.tome.romain}</span>
            <h2 class="display-title tome-title">{groupe.tome.titre}</h2>
          </div>
          <div class="tome-head-right">
            <span class="italic-note">{groupe.tome.sousTitre}</span>
            <span class="meta-mono">
              {#if TOMES_PUBLIES.includes(groupe.tome.numero)}contenu publié{:else}en rédaction{/if}
            </span>
          </div>
        </header>

        <div class="lecon-list">
          {#each groupe.lecons as lecon}
            {@const statut = statutLecon(lecon, $progress.chapitresLus, reprise.slug)}
            <a class="lecon-row" href="{base}/cours/{lecon.slug}">
              <span class="lecon-num">{String(lecon.numero).padStart(2, '0')}</span>
              <span class="lecon-corps">
                <span class="lecon-titre">
                  {lecon.titre}
                  {#if lecon.epreuve}<span class="epreuve-tag">ÉPREUVE</span>{/if}
                </span>
                <span class="lecon-sous-titre">{lecon.sousTitre}</span>
                <span class="lecon-resume">{lecon.resume}</span>
                <span class="lecon-tags">
                  {#each lecon.tags as tag}<span class="tag">{tag}</span>{/each}
                </span>
              </span>
              <span class="lecon-meta">
                <span class="stamp-badge {statut.classe}">{statut.libelle}</span>
                <span class="meta-mono">{lecon.duree} · {lecon.difficulte}</span>
                {#if statut.note}<span class="meta-mono">{statut.note}</span>{/if}
              </span>
            </a>
          {/each}
        </div>
      </section>
    {/each}
  {/if}
</div>
