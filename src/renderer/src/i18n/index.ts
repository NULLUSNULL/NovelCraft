import { useAppStore } from '../store/useAppStore'

export type Lang = 'es' | 'en'

const DICT: Record<string, { es: string; en: string }> = {}

export function registerStrings(entries: Record<string, { es: string; en: string }>): void {
  Object.assign(DICT, entries)
}

export function translate(lang: Lang, key: string): string {
  const entry = DICT[key]
  if (!entry) return key
  return entry[lang] ?? entry.es
}

export function useLang(): Lang {
  const language = useAppStore((state) => state.settings.general.language)
  return language === 'en' ? 'en' : 'es'
}

export function useT(): (key: string) => string {
  const lang = useLang()
  return (key: string) => translate(lang, key)
}

export function t(lang: Lang, key: string): string {
  return translate(lang, key)
}
