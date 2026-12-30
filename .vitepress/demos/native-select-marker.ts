/** The demo of nebula's NativeSelect parts, by name. */

import { html, type TemplateResult } from '@c9up/aurora'
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function nativeSelectParts(lang: Lang): TemplateResult {
  return html`${NativeSelect({
    name: 'timezone',
    wrapperClass: 'w-fit',
    children: () => html`
      ${NativeSelectOption({ value: '', children: say(lang, 'Select a time zone', 'Choisir un fuseau') })}
      ${NativeSelectOptGroup({
        label: say(lang, 'Europe', 'Europe'),
        children: () => html`
          ${NativeSelectOption({ value: 'Europe/Zurich', children: 'Zurich' })}
          ${NativeSelectOption({ value: 'Europe/Paris', children: 'Paris' })}
        `,
      })}
      ${NativeSelectOptGroup({
        label: say(lang, 'America', 'Amérique'),
        children: () => html`
          ${NativeSelectOption({ value: 'America/New_York', children: 'New York' })}
          ${NativeSelectOption({ value: 'America/Chicago', disabled: true, children: 'Chicago' })}
        `,
      })}
    `,
  })}`
}

export const NATIVE_SELECT_MARKER: Record<string, Demo> = {
  'native-select-parts': nativeSelectParts,
}
