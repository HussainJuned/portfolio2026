import type { ThemePresetId } from '../../shared/content'

/** One theme's colour tokens; names match the CSS variables in index.css. */
export type Palette = {
  background: string
  surface: string
  foreground: string
  muted: string
  border: string
  accent: string
  accentHover: string
}

export type ThemePreset = {
  id: ThemePresetId
  name: string
  light: Palette
  dark: Palette
}

/** Neutrals are shared so every preset keeps readable text; the accent carries the identity. */
const neutralLight = {
  background: '#fafaf7',
  surface: '#ffffff',
  foreground: '#15171c',
  muted: '#4b5060',
  border: '#e4e4df',
}
const neutralDark = {
  background: '#0f1115',
  surface: '#171a20',
  foreground: '#ecedee',
  muted: '#b3b8c2',
  border: '#262a31',
}

export const themePresets: ThemePreset[] = [
  {
    id: 'teal',
    name: 'Teal',
    light: { ...neutralLight, accent: '#0f6e66', accentHover: '#0a4f49' },
    dark: { ...neutralDark, accent: '#5ec4b6', accentHover: '#86d6cb' },
  },
  {
    id: 'indigo',
    name: 'Indigo',
    light: {
      ...neutralLight,
      background: '#f8f8fc',
      accent: '#4338ca',
      accentHover: '#3730a3',
    },
    dark: {
      ...neutralDark,
      background: '#0f1017',
      accent: '#a5b4fc',
      accentHover: '#c7d2fe',
    },
  },
  {
    id: 'amber',
    name: 'Amber',
    light: {
      ...neutralLight,
      background: '#fbf8f2',
      border: '#e8e2d6',
      accent: '#a14a07',
      accentHover: '#7c3a06',
    },
    dark: {
      ...neutralDark,
      background: '#13110e',
      accent: '#f5b544',
      accentHover: '#fbcd74',
    },
  },
  {
    id: 'rose',
    name: 'Rose',
    light: {
      ...neutralLight,
      background: '#fcf9f9',
      accent: '#be123c',
      accentHover: '#9f1239',
    },
    dark: {
      ...neutralDark,
      background: '#141012',
      accent: '#fb7f96',
      accentHover: '#fda4b6',
    },
  },
  {
    id: 'slate',
    name: 'Slate',
    light: {
      ...neutralLight,
      background: '#f8f9fa',
      accent: '#334155',
      accentHover: '#0f172a',
    },
    dark: {
      ...neutralDark,
      background: '#0d0f12',
      accent: '#cbd5e1',
      accentHover: '#f1f5f9',
    },
  },
]

export const getPreset = (id: ThemePresetId) =>
  themePresets.find((p) => p.id === id) ?? themePresets[0]

const toCss = (p: Palette) =>
  `--background:${p.background};--surface:${p.surface};--foreground:${p.foreground};` +
  `--muted:${p.muted};--border:${p.border};--accent:${p.accent};--accent-hover:${p.accentHover};`

/** CSS that overrides the default tokens in index.css with a preset's colours. */
export const presetCss = (preset: ThemePreset) =>
  `:root{${toCss(preset.light)}}.dark{${toCss(preset.dark)}}`
