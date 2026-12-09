import { browser } from '$app/environment';
import { writable } from 'svelte/store';

export type Theme = 'paper' | 'dim';

export interface SettingsState {
  theme: Theme;
  audioOn: boolean;
  volume: number;
}

const CLE = 'code-forge-settings';

const DEFAUT: SettingsState = {
  theme: 'paper',
  audioOn: false,
  volume: 0.6
};

function chargerInitial(): SettingsState {
  if (!browser) return { ...DEFAUT };
  try {
    const brut = localStorage.getItem(CLE);
    if (!brut) return { ...DEFAUT };
    const parse: Partial<SettingsState> = JSON.parse(brut) as Partial<SettingsState>;
    return {
      theme: parse.theme === 'dim' ? 'dim' : 'paper',
      // Politique autoplay : l'ambiance démarre toujours coupée, même si la
      // préférence précédente était ON. Le volume et le thème sont restaurés.
      audioOn: false,
      volume:
        typeof parse.volume === 'number' && parse.volume >= 0 && parse.volume <= 1
          ? parse.volume
          : 0.6
    };
  } catch {
    return { ...DEFAUT };
  }
}

export const settings = writable<SettingsState>(chargerInitial());

if (browser) {
  settings.subscribe((etat) => {
    document.documentElement.dataset.theme = etat.theme;
    try {
      localStorage.setItem(CLE, JSON.stringify(etat));
    } catch {
      // Stockage indisponible : les réglages restent en mémoire.
    }
  });
}

/** Bascule entre le Papier Archival et le mode DIM. */
export function basculerTheme(): void {
  settings.update((etat) => ({
    ...etat,
    theme: etat.theme === 'paper' ? 'dim' : 'paper'
  }));
}

export function definirTheme(theme: Theme): void {
  settings.update((etat) => ({ ...etat, theme }));
}

/** Active ou coupe l'ambiance sonore (toujours OFF au premier chargement). */
export function basculerAudio(): void {
  settings.update((etat) => ({ ...etat, audioOn: !etat.audioOn }));
}

export function definirVolume(volume: number): void {
  const borne = Math.min(1, Math.max(0, volume));
  settings.update((etat) => ({ ...etat, volume: borne }));
}
