/** The demos of nebula's atoms, by registry name. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  AccessibleIcon,
  AspectRatio,
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  Badge,
  Button,
  buttonVariants,
  CheckIcon,
  Checkbox,
  ChevronDownIcon,
  ChevronUpIcon,
  Image,
  Input,
  Kbd,
  Label,
  Marker,
  NativeSelect,
  Progress,
  ScrollArea,
  SearchIcon,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  setImageResolver,
  Textarea,
  Toggle,
  VisuallyHidden,
  XIcon,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

/** Pictures from the docs' own public folder, so a demo needs no network. */
const PICTURES = {
  database: '/images/features/database.webp',
  frontend: '/images/features/frontend.webp',
  realtime: '/images/features/realtime.webp',
  architecture: '/images/architecture-en.webp',
}

function buttons(lang: Lang): TemplateResult {
  return html`<div class="flex flex-wrap items-center gap-3">
    ${Button({ children: say(lang, 'Save', 'Enregistrer') })}
    ${Button({ variant: 'secondary', children: say(lang, 'Secondary', 'Secondaire') })}
    ${Button({ variant: 'outline', children: say(lang, 'Outline', 'Contour') })}
    ${Button({ variant: 'ghost', children: say(lang, 'Ghost', 'Discret') })}
    ${Button({ variant: 'destructive', children: say(lang, 'Delete', 'Supprimer') })}
    ${Button({ variant: 'link', children: say(lang, 'Link', 'Lien') })}
    ${Button({ disabled: true, children: say(lang, 'Disabled', 'Désactivé') })}
  </div>`
}

function accessibleIcon(lang: Lang): TemplateResult {
  const open = signal(false)
  return html`<div class="flex items-center gap-3">
    ${Button({
      size: 'icon',
      variant: 'outline',
      children: AccessibleIcon({ label: say(lang, 'Search', 'Rechercher'), children: SearchIcon() }),
    })}
    ${Button({
      size: 'icon',
      variant: 'outline',
      children: AccessibleIcon({ label: say(lang, 'Close', 'Fermer'), children: XIcon() }),
    })}
    ${Button({
      size: 'icon',
      variant: 'ghost',
      onClick: () => open(!open()),
      children: AccessibleIcon({
        label: () => (open() ? say(lang, 'Collapse', 'Replier') : say(lang, 'Expand', 'Déplier')),
        children: () => (open() ? ChevronUpIcon() : ChevronDownIcon()),
      }),
    })}
  </div>`
}

function aspectRatio(lang: Lang): TemplateResult {
  return html`<div class="w-full max-w-lg">
    ${AspectRatio({
      ratio: 16 / 9,
      class: 'bg-muted overflow-hidden rounded-lg',
      children: html`<img
        src="${PICTURES.architecture}"
        alt="${say(lang, 'The architecture of a REAM app', 'L’architecture d’une app REAM')}"
        class="h-full w-full object-cover"
      >`,
    })}
  </div>`
}

function avatar(lang: Lang): TemplateResult {
  return html`<div class="flex flex-wrap items-center gap-6">
    ${Avatar({
      children: () => html`
        ${AvatarImage({ src: PICTURES.frontend, alt: 'Ada Lovelace' })}
        ${AvatarFallback({ children: 'AL' })}
      `,
    })}
    ${Avatar({ children: () => AvatarFallback({ children: 'GH' }) })}
    ${Avatar({
      size: 'lg',
      children: () => html`
        ${AvatarImage({ src: PICTURES.database, alt: 'Alan Turing' })}
        ${AvatarFallback({ children: 'AT' })}
        ${AvatarBadge({ class: 'bg-green-600' })}
      `,
    })}
    ${AvatarGroup({
      children: html`
        ${Avatar({ children: () => AvatarFallback({ children: 'AL' }) })}
        ${Avatar({ children: () => AvatarFallback({ children: 'GH' }) })}
        ${Avatar({ children: () => AvatarFallback({ children: 'MH' }) })}
        ${AvatarGroupCount({
          children: html`<span aria-label="${say(lang, '3 more', '3 de plus')}">+3</span>`,
        })}
      `,
    })}
  </div>`
}

function badges(lang: Lang): TemplateResult {
  return html`<div class="flex flex-wrap items-center gap-2">
    ${Badge({ children: say(lang, 'Active', 'Actif') })}
    ${Badge({ variant: 'secondary', children: say(lang, 'Draft', 'Brouillon') })}
    ${Badge({ variant: 'destructive', children: say(lang, 'Overdue', 'En retard') })}
    ${Badge({ variant: 'outline', children: 'v2.4' })}
    ${Badge({ variant: 'secondary', children: html`${CheckIcon()} ${say(lang, 'Verified', 'Vérifié')}` })}
  </div>`
}

function checkbox(lang: Lang): TemplateResult {
  const invoices = ['1042', '1043', '1044']
  const selected = signal<readonly string[]>(['1043'])
  const invoice = (number: string): string => say(lang, `Invoice ${number}`, `Facture ${number}`)
  return html`<div class="flex flex-col gap-4">
    <div class="flex items-center gap-2">
      ${Checkbox({ id: 'terms', name: 'terms', required: true })}
      ${Label({ for: 'terms', children: say(lang, 'I accept the terms', 'J’accepte les conditions') })}
    </div>
    <div class="flex flex-col gap-2 rounded-md border p-3">
      <div class="flex items-center gap-2">
        ${Checkbox({
          id: 'all-invoices',
          checked: () => selected().length === invoices.length,
          indeterminate: () => selected().length > 0 && selected().length < invoices.length,
          onCheckedChange: (checked) => selected(checked ? invoices : []),
        })}
        ${Label({ for: 'all-invoices', children: say(lang, 'All invoices', 'Toutes les factures') })}
      </div>
      ${invoices.map(
        (number) => html`<div class="flex items-center gap-2 pl-6">
          ${Checkbox({
            id: `invoice-${number}`,
            checked: () => selected().includes(number),
            onCheckedChange: (checked) =>
              selected(checked ? [...selected(), number] : selected().filter((id) => id !== number)),
          })}
          ${Label({ for: `invoice-${number}`, children: invoice(number) })}
        </div>`,
      )}
    </div>
  </div>`
}

function image(lang: Lang): TemplateResult {
  // The docs site has no image endpoint: every variant is the file itself.
  setImageResolver((src) => src)
  const pictures = [
    { src: PICTURES.database, alt: say(lang, 'A database', 'Une base de données') },
    { src: PICTURES.frontend, alt: say(lang, 'A web page', 'Une page web') },
    { src: PICTURES.realtime, alt: say(lang, 'Live messages', 'Des messages en direct') },
  ]
  return html`<div class="flex flex-wrap gap-4">
    ${pictures.map(
      (picture) => html`<figure class="flex flex-col items-center gap-2">
        ${Image({ src: picture.src, alt: picture.alt, width: 96, height: 96, layout: 'fixed', class: 'rounded-md' })}
        <figcaption class="text-muted-foreground text-xs">${picture.alt}</figcaption>
      </figure>`,
    )}
  </div>`
}

function input(lang: Lang): TemplateResult {
  const query = signal('')
  return html`<div class="flex w-full max-w-sm flex-col gap-4">
    <div class="grid gap-2">
      ${Label({ for: 'email', children: say(lang, 'Email', 'E-mail') })}
      ${Input({ id: 'email', name: 'email', type: 'email', autocomplete: 'email', placeholder: 'ada@example.ch' })}
    </div>
    <div class="grid gap-2">
      ${Input({
        type: 'search',
        label: say(lang, 'Search members', 'Rechercher des membres'),
        placeholder: say(lang, 'Search…', 'Rechercher…'),
        value: query,
        onInput: (value) => query(value),
      })}
      <p class="text-muted-foreground text-sm">${() =>
        query() === '' ? say(lang, 'Type to search.', 'Tapez pour rechercher.') : `${say(lang, 'Searching for', 'Recherche de')} « ${query()} »`}</p>
    </div>
  </div>`
}

function kbd(lang: Lang): TemplateResult {
  return html`<div class="flex flex-col gap-3 text-sm">
    <p>${say(lang, 'Press', 'Appuyez sur')} ${Kbd({ children: '⌘' })} ${Kbd({ children: 'K' })} ${say(lang, 'to search.', 'pour rechercher.')}</p>
    <p>${Kbd({ children: say(lang, 'Esc', 'Échap') })} ${say(lang, 'closes the dialog.', 'ferme la boîte de dialogue.')}</p>
  </div>`
}

function label(lang: Lang): TemplateResult {
  return html`<div class="flex w-full max-w-sm flex-col gap-4">
    <div class="grid gap-2">
      ${Label({ for: 'company', children: say(lang, 'Company', 'Entreprise') })}
      ${Input({ id: 'company', name: 'company' })}
    </div>
    <div class="flex items-center gap-2">
      ${Checkbox({ id: 'newsletter', name: 'newsletter' })}
      ${Label({ for: 'newsletter', children: say(lang, 'Send me the newsletter', 'Envoyez-moi la lettre d’information') })}
    </div>
  </div>`
}

function marker(lang: Lang): TemplateResult {
  return html`<div class="flex w-full flex-col gap-4">
    ${Marker({ label: say(lang, 'Yesterday', 'Hier') })}
    ${Marker({ variant: 'muted', label: say(lang, 'Ada joined the conversation', 'Ada a rejoint la conversation') })}
    ${Marker({ variant: 'destructive', label: say(lang, 'Context truncated', 'Contexte tronqué') })}
    ${Marker({ icon: CheckIcon(), label: say(lang, 'Marked as resolved', 'Marqué comme résolu') })}
    ${Marker({ label: say(lang, 'Edited', 'Modifié'), rules: false, align: 'start' })}
  </div>`
}

function nativeSelect(lang: Lang): TemplateResult {
  const timezone = signal('Europe/Zurich')
  return html`<div class="flex w-full max-w-sm flex-col gap-4">
    <div class="grid gap-2">
      ${Label({ for: 'country', children: say(lang, 'Country', 'Pays') })}
      ${NativeSelect({
        id: 'country',
        name: 'country',
        placeholder: say(lang, 'Choose a country', 'Choisissez un pays'),
        options: [
          { value: 'ch', label: say(lang, 'Switzerland', 'Suisse') },
          { value: 'fr', label: 'France' },
          { value: 'de', label: say(lang, 'Germany', 'Allemagne') },
        ],
      })}
    </div>
    <div class="grid gap-2">
      ${Label({ for: 'timezone', children: say(lang, 'Time zone', 'Fuseau horaire') })}
      ${NativeSelect({
        id: 'timezone',
        name: 'timezone',
        value: timezone,
        onValueChange: (value) => timezone(value),
        options: [
          { value: 'Europe/Zurich', label: 'Zurich', group: 'Europe' },
          { value: 'Europe/Paris', label: 'Paris', group: 'Europe' },
          { value: 'America/New_York', label: 'New York', group: say(lang, 'America', 'Amérique') },
          { value: 'America/Los_Angeles', label: 'Los Angeles', group: say(lang, 'America', 'Amérique') },
        ],
      })}
      <p class="text-muted-foreground text-sm">${() => `${say(lang, 'Value: ', 'Valeur : ')}${timezone()}`}</p>
    </div>
  </div>`
}

function progress(lang: Lang): TemplateResult {
  const step = signal(1)
  const stepLabel = (): string => say(lang, `Step ${step()} of 4`, `Étape ${step()} sur 4`)
  return html`<div class="flex w-full max-w-sm flex-col gap-6">
    <div class="grid gap-2">
      <p class="text-sm font-medium">${say(lang, 'Profile completion', 'Profil complété')}</p>
      ${Progress({ value: 40, label: say(lang, 'Profile completion', 'Profil complété') })}
    </div>
    <div class="grid gap-2">
      <p class="text-sm font-medium">${stepLabel}</p>
      ${Progress({ value: step, max: 4, label: stepLabel })}
      <div class="flex gap-2">
        ${Button({
          variant: 'outline',
          size: 'sm',
          disabled: () => step() === 1,
          onClick: () => step(Math.max(step() - 1, 1)),
          children: say(lang, 'Back', 'Retour'),
        })}
        ${Button({
          size: 'sm',
          disabled: () => step() === 4,
          onClick: () => step(Math.min(step() + 1, 4)),
          children: say(lang, 'Next', 'Suivant'),
        })}
      </div>
    </div>
  </div>`
}

function scrollArea(lang: Lang): TemplateResult {
  const tags = Array.from({ length: 30 }, (_, index) => `v1.2.0-beta.${30 - index}`)
  return ScrollArea({
    class: 'max-h-48 w-40 rounded-md border',
    children: html`<div class="p-4">
      <h4 class="mb-3 text-sm leading-none font-medium">${say(lang, 'Tags', 'Étiquettes')}</h4>
      ${tags.map((tag) => html`<div class="text-sm">${tag}</div>${Separator({ class: 'my-1' })}`)}
    </div>`,
  })
}

function separator(lang: Lang): TemplateResult {
  return html`<div class="w-full max-w-sm">
    <div class="flex flex-col gap-1">
      <h4 class="text-sm leading-none font-medium">nebula</h4>
      <p class="text-muted-foreground text-sm">${say(lang, 'Components you own, on aurora.', 'Des composants à vous, sur aurora.')}</p>
    </div>
    ${Separator({ class: 'my-6' })}
    <div class="flex h-5 items-center gap-4 text-sm">
      <span>Blog</span>
      ${Separator({ orientation: 'vertical' })}
      <span>${say(lang, 'Docs', 'Documentation')}</span>
      ${Separator({ orientation: 'vertical' })}
      <span>${say(lang, 'Source', 'Sources')}</span>
    </div>
  </div>`
}

function skeleton(lang: Lang): TemplateResult {
  return html`<div
    class="flex items-center gap-4"
    aria-busy="true"
    aria-label="${say(lang, 'Loading the profile', 'Chargement du profil')}"
  >
    ${Skeleton({ class: 'size-10 rounded-full' })}
    <div class="flex flex-col gap-2">
      ${Skeleton({ class: 'h-4 w-64' })}
      ${Skeleton({ class: 'h-4 w-40' })}
    </div>
  </div>`
}

function slider(lang: Lang): TemplateResult {
  const budget = signal(500)
  return html`<div class="flex w-full max-w-sm flex-col gap-3">
    <div class="flex items-center justify-between">
      ${Label({ for: 'budget', children: say(lang, 'Monthly budget', 'Budget mensuel') })}
      <span class="text-muted-foreground text-sm">${() => `CHF ${budget()}`}</span>
    </div>
    ${Slider({
      id: 'budget',
      name: 'budget',
      min: 0,
      max: 2000,
      step: 50,
      value: budget,
      onValueChange: (value) => budget(value),
    })}
  </div>`
}

function spinner(lang: Lang): TemplateResult {
  const saving = signal(false)
  return html`<div class="flex flex-wrap items-center gap-6">
    <span class="flex items-center gap-2 text-sm">
      ${Spinner({ label: say(lang, 'Loading invoices', 'Chargement des factures') })}
      ${say(lang, 'Loading invoices…', 'Chargement des factures…')}
    </span>
    ${Spinner({ class: 'size-8 text-muted-foreground', label: say(lang, 'Loading', 'Chargement') })}
    ${Button({
      disabled: saving,
      onClick: () => {
        saving(true)
        setTimeout(() => saving(false), 1500)
      },
      children: () =>
        saving()
          ? html`${Spinner({ label: say(lang, 'Saving', 'Enregistrement') })} ${say(lang, 'Save', 'Enregistrer')}`
          : say(lang, 'Save', 'Enregistrer'),
    })}
  </div>`
}

function switches(lang: Lang): TemplateResult {
  const airplane = signal(false)
  return html`<div class="flex flex-col gap-4">
    <div class="flex items-center gap-2">
      ${Switch({ id: 'airplane-mode', checked: airplane, onCheckedChange: (on) => airplane(on) })}
      ${Label({ for: 'airplane-mode', children: say(lang, 'Airplane mode', 'Mode avion') })}
    </div>
    <p class="text-muted-foreground text-sm">${() =>
      airplane() ? say(lang, 'Airplane mode is on.', 'Le mode avion est activé.') : say(lang, 'Airplane mode is off.', 'Le mode avion est désactivé.')}</p>
  </div>`
}

function textarea(lang: Lang): TemplateResult {
  const note = signal('')
  return html`<div class="flex w-full max-w-lg flex-col gap-2">
    ${Label({ for: 'bio', children: say(lang, 'Bio', 'Présentation') })}
    ${Textarea({
      id: 'bio',
      name: 'bio',
      placeholder: say(lang, 'A few words about you', 'Quelques mots sur vous'),
      value: note,
      onInput: (value) => note(value),
    })}
    <p class="text-muted-foreground text-sm">${() => `${note().length} / 500`}</p>
  </div>`
}

function toggle(lang: Lang): TemplateResult {
  const bold = signal(false)
  const italic = signal(true)
  const done = signal(false)
  return html`<div class="flex flex-wrap items-center gap-2">
    ${Toggle({ pressed: bold, onPressedChange: bold, label: say(lang, 'Bold', 'Gras'), children: html`<b>B</b>` })}
    ${Toggle({ pressed: italic, onPressedChange: italic, label: say(lang, 'Italic', 'Italique'), children: html`<i>I</i>` })}
    ${Toggle({
      variant: 'outline',
      pressed: done,
      onPressedChange: done,
      children: html`${CheckIcon()} ${say(lang, 'Done', 'Terminé')}`,
    })}
  </div>`
}

function visuallyHidden(lang: Lang): TemplateResult {
  return html`<div class="flex flex-col gap-4">
    ${VisuallyHidden({
      focusable: true,
      children: html`<a href="#content" class="${buttonVariants({ variant: 'outline' })}">${say(lang, 'Skip to content', 'Aller au contenu')}</a>`,
    })}
    <div id="content" class="flex items-center gap-3">
      <button type="button" class="${buttonVariants({ variant: 'outline', size: 'icon' })}">
        ${XIcon()}${VisuallyHidden({ children: say(lang, 'Delete', 'Supprimer') })}
      </button>
      <p class="text-muted-foreground text-sm">${say(
        lang,
        'The cross is named “Delete” for a screen reader. Press Tab: the skip link shows once it has focus.',
        'La croix s’appelle « Supprimer » pour un lecteur d’écran. Appuyez sur Tab : le lien d’évitement s’affiche quand il a le focus.',
      )}</p>
    </div>
  </div>`
}

export const ATOMS: Record<string, Demo> = {
  'accessible-icon': accessibleIcon,
  'aspect-ratio': aspectRatio,
  avatar,
  badge: badges,
  button: buttons,
  checkbox,
  image,
  input,
  kbd,
  label,
  marker,
  'native-select': nativeSelect,
  progress,
  'scroll-area': scrollArea,
  separator,
  skeleton,
  slider,
  spinner,
  switch: switches,
  textarea,
  toggle,
  'visually-hidden': visuallyHidden,
}
