<script lang="ts">
  import { base } from '$app/paths';
  import AmbientAudioEngine from '$lib/components/AmbientAudioEngine.svelte';
  import { LECONS, TOTAL_LECONS } from '$lib/data/curriculum';
  import { progress } from '$lib/stores/progress';
  import { basculerTheme, settings } from '$lib/stores/settings';
  import { calculerRangLocal } from '$lib/wasm/bridge';

  let xpAffiche = $state($progress.xp);

  let rangInfo = $derived(calculerRangLocal($progress.xp));
  let atelier = $derived(
    LECONS.find((lecon) => !$progress.chapitresLus.includes(lecon.slug)) ?? LECONS[0]
  );
  let lues = $derived($progress.chapitresLus.length);

  // Compteur d'XP animé en ressort vers la valeur réelle du store.
  $effect(() => {
    const cible = $progress.xp;
    let raf = 0;
    const pas = (): void => {
      xpAffiche += (cible - xpAffiche) * 0.12;
      if (Math.abs(cible - xpAffiche) < 0.5) {
        xpAffiche = cible;
        return;
      }
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  });
</script>

<header class="masthead">
  <div class="masthead-top">
    <a class="brand" href="{base}/" aria-label="F. Forge — page d'accueil">
      <span class="brand-mark">F.</span>
      <span class="brand-name">Forge</span>
      <span class="brand-sep" aria-hidden="true"></span>
      <span class="brand-sub">une publication interactive pour les programmeurs</span>
    </a>

    <nav class="masthead-nav" aria-label="Navigation principale">
      <a class="nav-link" href="{base}/sommaire">Sommaire</a>
      <a class="nav-link" href="{base}/cours/{atelier.slug}">Atelier</a>
      <a class="nav-link" href="{base}/#progression">Progression</a>
    </nav>

    <div class="masthead-actions">
      <AmbientAudioEngine />
      <button
        type="button"
        class="btn-control"
        aria-pressed={$settings.theme === 'dim'}
        onclick={() => basculerTheme()}
        title="Basculer entre Papier Archival et mode DIM"
      >
        DIM
      </button>
    </div>
  </div>

  <div class="subheader">
    <div class="subheader-inner">
      <span>VOL. I–X § TOME DES FONDATIONS § {TOTAL_LECONS} LEÇONS LIBRES</span>
      <span>
        PROGRESSION : <span class="xp-value">{Math.round(xpAffiche)} XP</span> § RANG :
        <span class="rank-value">{rangInfo.rang}</span> § {lues}/{TOTAL_LECONS} LEÇONS LUES
      </span>
    </div>
  </div>
</header>
