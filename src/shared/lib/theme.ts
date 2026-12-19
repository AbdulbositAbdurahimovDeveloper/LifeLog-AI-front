// Created by: Abdulbosit
export type ThemeChoice = 'system' | 'light' | 'dark'

const KEY = 'll.theme'
const query = () => window.matchMedia('(prefers-color-scheme: dark)')

export function getTheme(): ThemeChoice {
  const saved = localStorage.getItem(KEY)
  return saved === 'light' || saved === 'dark' ? saved : 'system'
}

function apply(choice: ThemeChoice) {
  const dark = choice === 'dark' || (choice === 'system' && query().matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
}

export function setTheme(choice: ThemeChoice): void {
  if (choice === 'system') localStorage.removeItem(KEY)
  else localStorage.setItem(KEY, choice)
  apply(choice)
}

/** Render'dan oldin chaqiriladi; "system" bo'lsa qurilma sozlamasiga ergashadi. */
export function initTheme(): void {
  apply(getTheme())
  query().addEventListener('change', () => apply(getTheme()))
}
