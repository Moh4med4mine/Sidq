export interface Theme {
  id: string;
  label: string;
  /** Couleur d'accent (textes, bordures actives) */
  accent: string;
  /** Couleur de bouton (fond plein) */
  strong: string;
}

export const THEMES: Theme[] = [
  { id: 'emerald', label: 'Émeraude', accent: '16 185 129', strong: '5 150 105' },
  { id: 'blue', label: 'Bleu', accent: '59 130 246', strong: '37 99 235' },
  { id: 'violet', label: 'Violet', accent: '139 92 246', strong: '124 58 237' },
  { id: 'red', label: 'Rouge', accent: '239 68 68', strong: '220 38 38' },
];

export const DEFAULT_THEME_ID = 'emerald';

export function applyTheme(id: string) {
  const theme = THEMES.find((t) => t.id === id) ?? THEMES[0];
  document.documentElement.style.setProperty('--primary-rgb', theme.accent);
  document.documentElement.style.setProperty('--primary-strong-rgb', theme.strong);
}
