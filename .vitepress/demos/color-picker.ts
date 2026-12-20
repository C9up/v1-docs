/**
 * The demos of nebula's ColorPicker, by registry name.
 */

import { form, html, signal, type TemplateResult } from '@c9up/aurora'
import {
  bind,
  type ColorFormat,
  ColorPicker,
  type ColorPickerLabels,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  fieldIds,
  Form,
  Label,
  NativeSelect,
  SubmitButton,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

/** Tailwind's 500s, a palette a reader recognises. */
const SWATCHES = [
  { value: '#ef4444', en: 'Red', fr: 'Rouge' },
  { value: '#f97316', en: 'Orange', fr: 'Orange' },
  { value: '#eab308', en: 'Yellow', fr: 'Jaune' },
  { value: '#22c55e', en: 'Green', fr: 'Vert' },
  { value: '#06b6d4', en: 'Cyan', fr: 'Cyan' },
  { value: '#3b82f6', en: 'Blue', fr: 'Bleu' },
  { value: '#8b5cf6', en: 'Violet', fr: 'Violet' },
  { value: '#ec4899', en: 'Pink', fr: 'Rose' },
]

const swatches = (lang: Lang) => SWATCHES.map((swatch) => ({ value: swatch.value, label: say(lang, swatch.en, swatch.fr) }))

/** The picker's words in French; English is nebula's default. */
function labels(lang: Lang): Partial<ColorPickerLabels> {
  return lang === 'fr'
    ? {
        dialog: 'Choisir une couleur',
        area: 'Saturation et luminosité',
        areaValue: (saturation, brightness) => `saturation ${saturation} %, luminosité ${brightness} %`,
        hue: 'Teinte',
        hueValue: (degrees) => `teinte ${degrees}°`,
        alpha: 'Opacité',
        alphaValue: (percent) => `opacité ${percent} %`,
        input: 'Valeur de la couleur',
        swatches: 'Couleurs prédéfinies',
        eyeDropper: 'Prélever une couleur à l’écran',
      }
    : {}
}

function colorPicker(lang: Lang): TemplateResult {
  const color = signal<string | undefined>('#3b82f6')
  const ids = fieldIds()
  return html`<div class="flex w-56 flex-col gap-2">
    ${Label({ for: ids.control, children: say(lang, 'Accent color', 'Couleur d’accent') })}
    ${ColorPicker({
      id: ids.control,
      name: 'accent',
      value: color,
      onValueChange: (next) => color(next),
      swatches: swatches(lang),
      labels: labels(lang),
    })}
    <p class="text-muted-foreground text-sm">${say(lang, 'Posts', 'Envoie')} <code>accent=${color}</code></p>
  </div>`
}

const FORMATS: readonly ColorFormat[] = ['hex', 'rgb', 'hsl', 'oklch']

function colorPickerFormat(lang: Lang): TemplateResult {
  const format = signal<ColorFormat>('oklch')
  const color = signal<string | undefined>(undefined)
  const formatId = fieldIds().control
  const colorId = fieldIds().control
  return html`<div class="grid w-72 grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2">
    ${Label({ for: formatId, children: say(lang, 'Format', 'Format') })}
    ${NativeSelect({
      id: formatId,
      options: FORMATS.map((value) => ({ value, label: value })),
      value: format,
      onValueChange: (next) => {
        const chosen = FORMATS.find((value) => value === next)
        if (chosen !== undefined) format(chosen)
      },
    })}
    ${Label({ for: colorId, children: say(lang, 'Color', 'Couleur') })}
    ${ColorPicker({
      id: colorId,
      defaultValue: 'oklch(62.8% 0.2577 29.23 / 0.8)',
      format,
      onValueChange: (next) => color(next),
      labels: labels(lang),
    })}
    <p class="text-muted-foreground col-span-2 text-sm">${() =>
      color() === undefined
        ? say(lang, 'Change the color to see its value.', 'Changez la couleur pour voir sa valeur.')
        : html`<code>${color}</code>`}</p>
  </div>`
}

function colorPickerForm(lang: Lang): TemplateResult {
  const saved = signal<string | undefined>(undefined)
  const theme = form({
    initial: { brand: '#3b82f6' },
    validate: (values) =>
      values.brand.toLowerCase() === '#ffffff'
        ? { brand: say(lang, 'White would not show on the page.', 'Le blanc ne se verrait pas sur la page.') }
        : {},
    submit: async (values) => {
      await new Promise((resolve) => setTimeout(resolve, 600))
      saved(values.brand)
    },
  })
  const { field, set, name } = bind(theme, 'brand')
  const ids = fieldIds()
  return html`<div class="flex w-full max-w-xs flex-col gap-3">
    ${Form({
      form: theme,
      children: [
        Field({
          ids,
          invalid: () => field.error() !== null,
          children: () => html`
            ${FieldLabel({ children: say(lang, 'Brand color', 'Couleur de la marque') })}
            ${ColorPicker({
              id: ids.control,
              name,
              describedBy: ids.describedBy,
              value: () => field.value(),
              onValueChange: set,
              invalid: () => field.error() !== null,
              alpha: false,
              swatches: [...swatches(lang), { value: '#ffffff', label: say(lang, 'White', 'Blanc') }],
              labels: labels(lang),
            })}
            ${FieldDescription({ children: say(lang, 'Buttons and links use it.', 'Les boutons et les liens l’utilisent.') })}
            ${FieldError({ children: () => field.error() ?? undefined })}
          `,
        }),
        SubmitButton({
          form: theme,
          label: say(lang, 'Save', 'Enregistrer'),
          pendingLabel: say(lang, 'Saving…', 'Enregistrement…'),
        }),
      ],
    })}
    <p class="text-muted-foreground text-sm" role="status">${() => {
      const brand = saved()
      return brand === undefined ? '' : say(lang, `Saved ${brand}.`, `${brand} enregistré.`)
    }}</p>
  </div>`
}

export const COLOR_PICKER: Record<string, Demo> = {
  'color-picker': colorPicker,
  'color-picker-format': colorPickerFormat,
  'color-picker-form': colorPickerForm,
}
