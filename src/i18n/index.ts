import type { UiLang } from '../types/rirekisho';
import idDict from './locales/id.json';
import jaDict from './locales/ja.json';

// Compile-time strict key parity check between ID and JA dictionaries (per i18n-translator skill)
type Dict = typeof idDict;
const _parityIdToJa: Dict = jaDict;
const _parityJaToId: typeof jaDict = idDict;
void _parityIdToJa;
void _parityJaToId;

export const DICTIONARIES: Record<UiLang, Dict> = {
  id: idDict,
  ja: jaDict,
};

type SectionKey = keyof Dict;
type EntryKey<S extends SectionKey> = keyof Dict[S] & string;

export function getDict(lang: UiLang): Dict {
  return DICTIONARIES[lang];
}

export function fmt(
  template: string,
  params?: Record<string, string | number>
): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    key in params ? String(params[key]) : `{${key}}`
  );
}

export function tKey<S extends SectionKey>(
  lang: UiLang,
  section: S,
  key: EntryKey<S>,
  params?: Record<string, string | number>
): string {
  const raw = DICTIONARIES[lang][section][key] as unknown as string;
  return fmt(raw, params);
}
