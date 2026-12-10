/** The demos of nebula's atoms, by registry name. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  AccessibleIcon,
  ArrowUpIcon,
  AspectRatio,
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  Badge,
  BookmarkIcon,
  Button,
  buttonVariants,
  Checkbox,
  ChevronDownIcon,
  ChevronUpIcon,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
  fieldIds,
  GitBranchIcon,
  Image,
  Input,
  Item,
  ItemContent,
  ItemMedia,
  ItemTitle,
  Kbd,
  KbdGroup,
  Label,
  Marker,
  NativeSelect,
  Progress,
  RefBadge,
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
  return html`<div class="flex flex-wrap items-center gap-2 md:flex-row">
    ${Button({ variant: 'outline', children: say(lang, 'Button', 'Bouton') })}
    ${Button({ variant: 'outline', size: 'icon', label: say(lang, 'Submit', 'Envoyer'), children: ArrowUpIcon() })}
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
  return html`<div class="w-full max-w-sm">
    ${AspectRatio({
      ratio: 16 / 9,
      class: 'rounded-lg bg-muted',
      children: html`<img
        src="${PICTURES.architecture}"
        alt="${say(lang, 'Photo', 'Photo')}"
        class="size-full rounded-lg object-cover grayscale dark:brightness-20"
      >`,
    })}
  </div>`
}

function avatar(_lang: Lang): TemplateResult {
  return html`<div class="flex flex-row flex-wrap items-center gap-6 md:gap-12">
    ${Avatar({
      children: () => html`
        ${AvatarImage({ src: PICTURES.frontend, alt: '@shadcn', class: 'grayscale' })}
        ${AvatarFallback({ children: 'CN' })}
      `,
    })}
    ${Avatar({
      children: () => html`
        ${AvatarImage({ src: PICTURES.database, alt: '@evilrabbit' })}
        ${AvatarFallback({ children: 'ER' })}
        ${AvatarBadge({ class: 'bg-green-600 dark:bg-green-800' })}
      `,
    })}
    ${AvatarGroup({
      class: 'grayscale',
      children: html`
        ${Avatar({
          children: () => html`
            ${AvatarImage({ src: PICTURES.frontend, alt: '@shadcn' })}
            ${AvatarFallback({ children: 'CN' })}
          `,
        })}
        ${Avatar({
          children: () => html`
            ${AvatarImage({ src: PICTURES.realtime, alt: '@maxleiter' })}
            ${AvatarFallback({ children: 'LR' })}
          `,
        })}
        ${Avatar({
          children: () => html`
            ${AvatarImage({ src: PICTURES.database, alt: '@evilrabbit' })}
            ${AvatarFallback({ children: 'ER' })}
          `,
        })}
        ${AvatarGroupCount({ children: '+3' })}
      `,
    })}
  </div>`
}

function badges(lang: Lang): TemplateResult {
  return html`<div class="flex w-full flex-wrap justify-center gap-2">
    ${Badge({ children: 'Badge' })}
    ${Badge({ variant: 'secondary', children: say(lang, 'Secondary', 'Secondaire') })}
    ${Badge({ variant: 'destructive', children: say(lang, 'Destructive', 'Destructif') })}
    ${Badge({ variant: 'outline', children: say(lang, 'Outline', 'Contour') })}
  </div>`
}

function checkbox(lang: Lang): TemplateResult {
  const accept = say(lang, 'Accept terms and conditions', 'Accepter les conditions générales')
  const enable = say(lang, 'Enable notifications', 'Activer les notifications')
  return FieldGroup({
    class: 'max-w-sm',
    children: html`
      ${Field({
        orientation: 'horizontal',
        children: () => html`
          ${Checkbox({ id: 'terms-checkbox', name: 'terms-checkbox' })}
          ${Label({ for: 'terms-checkbox', children: accept })}
        `,
      })}
      ${Field({
        orientation: 'horizontal',
        children: () => html`
          ${Checkbox({ id: 'terms-checkbox-2', name: 'terms-checkbox-2', defaultChecked: true })}
          ${FieldContent({
            children: html`
              ${FieldLabel({ for: 'terms-checkbox-2', children: accept })}
              ${FieldDescription({
                children: say(
                  lang,
                  'By clicking this checkbox, you agree to the terms.',
                  'En cochant cette case, vous acceptez les conditions.',
                ),
              })}
            `,
          })}
        `,
      })}
      ${Field({
        orientation: 'horizontal',
        disabled: true,
        children: () => html`
          ${Checkbox({ id: 'toggle-checkbox', name: 'toggle-checkbox', disabled: true })}
          ${FieldLabel({ for: 'toggle-checkbox', children: enable })}
        `,
      })}
      ${FieldLabel({
        children: Field({
          orientation: 'horizontal',
          children: () => html`
            ${Checkbox({ id: 'toggle-checkbox-2', name: 'toggle-checkbox-2' })}
            ${FieldContent({
              children: html`
                ${FieldTitle({ children: enable })}
                ${FieldDescription({
                  children: say(
                    lang,
                    'You can enable or disable notifications at any time.',
                    'Vous pouvez activer ou désactiver les notifications à tout moment.',
                  ),
                })}
              `,
            })}
          `,
        }),
      })}
    `,
  })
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
  const apiKey = fieldIds()
  return Field({
    ids: apiKey,
    children: () => html`
      ${FieldLabel({ children: say(lang, 'API Key', 'Clé d’API') })}
      ${Input({ id: apiKey.control, type: 'password', placeholder: 'sk-...', describedBy: apiKey.describedBy })}
      ${FieldDescription({
        children: say(
          lang,
          'Your API key is encrypted and stored securely.',
          'Votre clé d’API est chiffrée et stockée en sécurité.',
        ),
      })}
    `,
  })
}

function kbd(_lang: Lang): TemplateResult {
  return html`<div class="flex flex-col items-center gap-4">
    ${KbdGroup({
      children: html`${Kbd({ children: '⌘' })}${Kbd({ children: '⇧' })}${Kbd({ children: '⌥' })}${Kbd({ children: '⌃' })}`,
    })}
    ${KbdGroup({ children: html`${Kbd({ children: 'Ctrl' })}<span>+</span>${Kbd({ children: 'B' })}` })}
  </div>`
}

function label(lang: Lang): TemplateResult {
  return html`<div class="flex gap-2">
    ${Checkbox({ id: 'terms' })}
    ${Label({ for: 'terms', children: say(lang, 'Accept terms and conditions', 'Accepter les conditions générales') })}
  </div>`
}

function marker(lang: Lang): TemplateResult {
  return html`<div class="flex w-full max-w-sm flex-col gap-8 py-12">
    ${Marker({ icon: GitBranchIcon(), label: say(lang, 'Switched to a new branch', 'Passé sur une nouvelle branche') })}
    ${Marker({ icon: Spinner({}), label: html`<span class="shimmer">${say(lang, 'Thinking...', 'Réflexion...')}</span>` })}
    ${Marker({ variant: 'separator', label: say(lang, 'Conversation compacted', 'Conversation compactée') })}
    ${Marker({ icon: SearchIcon(), label: say(lang, 'Explored 4 files', '4 fichiers explorés') })}
  </div>`
}

function nativeSelect(lang: Lang): TemplateResult {
  return NativeSelect({
    wrapperClass: 'w-fit',
    options: [
      { value: '', label: say(lang, 'Select status', 'Choisir un statut') },
      { value: 'todo', label: say(lang, 'Todo', 'À faire') },
      { value: 'in-progress', label: say(lang, 'In Progress', 'En cours') },
      { value: 'done', label: say(lang, 'Done', 'Terminé') },
      { value: 'cancelled', label: say(lang, 'Cancelled', 'Annulé') },
    ],
  })
}

function progress(lang: Lang): TemplateResult {
  const value = signal(13)
  setTimeout(() => value(66), 500)
  return Progress({ value, label: say(lang, 'Progress', 'Progression'), class: 'w-[60%]' })
}

function refBadge(lang: Lang): TemplateResult {
  const head = say(lang, 'current', 'actuelle')
  return html`<div class="flex flex-wrap items-center gap-2">
    ${RefBadge({ name: 'main', head: true, headLabel: head })}
    ${RefBadge({ name: 'feature/search' })}
    ${RefBadge({ name: 'origin/main', kind: 'remote' })}
    ${RefBadge({ name: 'v1.4.0', kind: 'tag' })}
  </div>`
}

function scrollArea(lang: Lang): TemplateResult {
  const tags = Array.from({ length: 50 }, (_, index) => `v1.2.0-beta.${50 - index}`)
  return ScrollArea({
    class: 'h-72 w-48 rounded-md border',
    children: html`<div class="p-4">
      <h4 class="mb-4 text-sm leading-none font-medium">${say(lang, 'Tags', 'Étiquettes')}</h4>
      ${tags.map((tag) => html`<div class="text-sm">${tag}</div>${Separator({ class: 'my-2' })}`)}
    </div>`,
  })
}

function separator(lang: Lang): TemplateResult {
  return html`<div class="flex max-w-sm flex-col gap-4 text-sm">
    <div class="flex flex-col gap-1.5">
      <div class="leading-none font-medium">nebula</div>
      <div class="text-muted-foreground">${say(lang, 'The Foundation for your Design System', 'La base de votre design system')}</div>
    </div>
    ${Separator({})}
    <div>${say(
      lang,
      'A set of beautifully designed components that you can customize, extend, and build on.',
      'Des composants soignés que vous pouvez adapter, étendre et prendre comme base.',
    )}</div>
  </div>`
}

function skeleton(lang: Lang): TemplateResult {
  return html`<div
    class="flex items-center gap-4"
    aria-busy="true"
    aria-label="${say(lang, 'Loading the profile', 'Chargement du profil')}"
  >
    ${Skeleton({ class: 'h-12 w-12 rounded-full' })}
    <div class="space-y-2">
      ${Skeleton({ class: 'h-4 w-[250px]' })}
      ${Skeleton({ class: 'h-4 w-[200px]' })}
    </div>
  </div>`
}

function slider(lang: Lang): TemplateResult {
  return Slider({
    defaultValue: 75,
    max: 100,
    step: 1,
    label: say(lang, 'Volume', 'Volume'),
    class: 'mx-auto w-full max-w-xs',
  })
}

function spinner(lang: Lang): TemplateResult {
  return html`<div class="flex w-full max-w-xs flex-col gap-4 [--radius:1rem]">
    ${Item({
      variant: 'muted',
      children: html`
        ${ItemMedia({ children: Spinner({}) })}
        ${ItemContent({
          children: ItemTitle({
            class: 'line-clamp-1',
            children: say(lang, 'Processing payment...', 'Paiement en cours...'),
          }),
        })}
        ${ItemContent({
          class: 'flex-none justify-end',
          children: html`<span class="text-sm tabular-nums">${say(lang, '$100.00', '100,00 $')}</span>`,
        })}
      `,
    })}
  </div>`
}

function switches(lang: Lang): TemplateResult {
  return html`<div class="flex items-center space-x-2">
    ${Switch({ id: 'airplane-mode' })}
    ${Label({ for: 'airplane-mode', children: say(lang, 'Airplane Mode', 'Mode avion') })}
  </div>`
}

function textarea(lang: Lang): TemplateResult {
  return Textarea({ placeholder: say(lang, 'Type your message here.', 'Tapez votre message ici.') })
}

function toggle(lang: Lang): TemplateResult {
  return Toggle({
    label: say(lang, 'Toggle bookmark', 'Basculer le favori'),
    size: 'sm',
    variant: 'outline',
    children: html`${BookmarkIcon({ class: 'group-data-[state=on]/toggle:fill-foreground' })} ${say(lang, 'Bookmark', 'Favori')}`,
  })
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
  'ref-badge': refBadge,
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
