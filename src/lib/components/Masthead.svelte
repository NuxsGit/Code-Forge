<script lang="ts">
  import { base } from '$app/paths';
  import { progress } from '$lib/stores/progress';
  import { basculerAudio, basculerTheme, definirVolume, settings } from '$lib/stores/settings';
  import { calculerRangLocal } from '$lib/wasm/bridge';

  let volumeOuvert = $state(false);
  let xpAffiche = $state($progress.xp);

  let rangInfo = $derived(calculerRangLocal($progress.xp));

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

  function fermerVolume(): void {
    volumeOuvert = false;
  }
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
      <a class="nav-link" href="{base}/">Sommaire</a>
      <a class="nav-link" href="{base}/cours/fondations-memoire">Atelier</a>
      <a class="nav-link" href="{base}/#progression">Progression</a>
    </nav>

    <div class="masthead-actions">
      <div class="volume-wrap">
        <button
          type="button"
          class="btn-control"
          aria-pressed={$settings.audioOn}
          onclick={() => basculerAudio()}
          oncontextmenu={(e) => {
            e.preventDefault();
            volumeOuvert = !volumeOuvert;
          }}
          title="Ambiance sonore (clic droit : volume)"
        >
          <span class="wave-bars" class:on={$settings.audioOn} aria-hidden="true">
            <span></span><span></span><span></span><span></span>
          </span>
          SON : {$settings.audioOn ? 'ON' : 'OFF'}
        </button>
        {#if volumeOuvert}
          <div class="volume-popover" role="dialog" aria-label="Réglage du volume">
            <label class="meta-mono" for="volume-range">Volume d'ambiance</label>
            <input
              id="volume-range"
              type="range"
              min="0"
              max="100"
              value={Math.round($settings.volume * 100)}
              oninput={(e) => definirVolume(Number(e.currentTarget.value) / 100)}
            />
            <button type="button" class="btn-quiet" onclick={fermerVolume}>Fermer</button>
          </div>
        {/if}
      </div>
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
      <span>VOL. I § TOME DES FONDATIONS § 100 % STATIQUE &amp; GRATUIT</span>
      <span>
        PROGRESSION : <span class="xp-value">{Math.round(xpAffiche)} XP</span> § RANG :
        <span class="rank-value">{rangInfo.rang}</span>
      </span>
    </div>
  </div>
</header>
