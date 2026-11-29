/**
 * What every demo file shares: the page's language, the shape of a demo, and
 * the helper that picks a text in that language.
 */

import type { TemplateResult } from '@c9up/aurora'

export type Lang = 'en' | 'fr'

export type Demo = (lang: Lang) => TemplateResult

/** The English and the French of one text. */
export const say = (lang: Lang, en: string, fr: string): string => (lang === 'fr' ? fr : en)
