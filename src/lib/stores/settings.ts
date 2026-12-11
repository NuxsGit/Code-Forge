import { browser } from '$app/environment';
import { writable } from 'svelte/store';
import type { PisteAudioId } from '$lib/types/course';

export type Theme = 'paper' | 'dim';

export interface SettingsState {
  theme: Theme;
  /** Ambiance sélectionnée dans le chansonnier. */
  piste: PisteAudioId;
  /** Toujours faux au chargement : politique autoplay des navigateurs. */
  audioOn: boolean;
  volume: number;
}

const CLE = 'code-forge-settings';

const PISTES_VALIDES: PisteAudioId[] = ['luth', 'scriptorium', 'fete', 'foret', 'donjon'];

const DEFAUT: SettingsState = {
  theme: 'paper',
  piste: 'scriptorium',
  audioOn: false,
  volume: 0.6
};

function chargerInitial(): SettingsState {
  if (!browser) return { ...DEFAUT };
  try {
    const brut = localStorage.getItem(CLE);
    if (!brut) return { ...DEFAUT };
    const parse: Partial<SettingsState> = JSON.parse(brut) as Partial<SettingsState>;
    const piste =
      typeof parse.piste === 'string' && PISTES_VALIDES.includes(parse.piste as PisteAudioId)
        ? (parse.piste as PisteAudioId)
        : DEFAUT.piste;
    return {
      theme: parse.theme === 'dim' ? 'dim' : 'paper',
      piste,
      // Politique autoplay : le chansonnier démarre toujours en silence.
      audioOn: false,
      volume:
        typeof parse.volume === 'number' && parse.volume >= 0 && parse.volume <= 1
          ? parse.volume
          : DEFAUT.volume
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

/** Active ou coupe le chansonnier de l'atelier. */
export function basculerAudio(): void {
  settings.update((etat) => ({ ...etat, audioOn: !etat.audioOn }));
}

export function definirAudio(actif: boolean): void {
  settings.update((etat) => ({ ...etat, audioOn: actif }));
}

/** Change d'ambiance ; démarre la lecture si le chansonnier est ouvert. */
export function choisirPiste(piste: PisteAudioId): void {
  settings.update((etat) => ({ ...etat, piste }));
}

export function definirVolume(volume: number): void {
  const borne = Math.min(1, Math.max(0, volume));
  settings.update((etat) => ({ ...etat, volume: borne }));
}
