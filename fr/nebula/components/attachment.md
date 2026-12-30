# Attachment

Un fichier porté par un message. Deux formes pour un seul composant : une image s'affiche en vignette, tout le reste en pastille avec son extension, son nom et sa taille. Le choix se fait d'après le type MIME, que l'appelant a en général sous la main, plutôt que de lui faire choisir entre deux composants.

La taille est en unités binaires — 1024 octets au kilo — parce que c'est ce qu'affiche un gestionnaire de fichiers pour le même fichier, et qu'un « 1.2 MB » ici à côté d'un « 1.1 MB » là-bas pour un même envoi ressemble à un bug. Une pièce jointe supprimable reçoit un `<button>` de suppression distinct, à côté du lien, jamais un gestionnaire de clic sur la pastille : fusionnés, « ouvrir » et « supprimer » deviendraient le même geste, distingués seulement par l'endroit où l'on clique.

```sh
ream nebula:add attachment
```

Molécule · `molecules/Attachment.ts` · aucune dépendance

## Utilisation

<Demo name="attachment" />

```ts
import { html } from '@c9up/aurora'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  FileCodeIcon,
  Spinner,
  XIcon,
} from '@c9up/nebula'

const images = [
  { name: 'workspace.webp', meta: 'WEBP · 820 KB', src: '/images/features/frontend.webp', alt: 'Espace de travail' },
  { name: 'desk-reference.webp', meta: 'WEBP · 1.1 MB', src: '/images/features/database.webp', alt: 'Bureau' },
  { name: 'office-reference.webp', meta: 'WEBP · 940 KB', src: '/images/features/realtime.webp', alt: 'Locaux' },
]

html`<div class="mx-auto flex w-full max-w-sm flex-col gap-3 py-12">
  ${AttachmentGroup({
    children: images.map((image) =>
      Attachment({
        orientation: 'vertical',
        children: html`
          ${AttachmentMedia({ variant: 'image', children: html`<img src="${image.src}" alt="${image.alt}" />` })}
          ${AttachmentContent({
            children: html`
              ${AttachmentTitle({ children: image.name })}
              ${AttachmentDescription({ children: image.meta })}
            `,
          })}
        `,
      }),
    ),
  })}
  ${Attachment({
    state: 'uploading',
    class: 'w-full',
    children: html`
      ${AttachmentMedia({ children: Spinner() })}
      ${AttachmentContent({
        children: html`
          ${AttachmentTitle({ children: 'sales-dashboard.pdf' })}
          ${AttachmentDescription({ children: 'Envoi · 64 %' })}
        `,
      })}
      ${AttachmentActions({
        children: AttachmentAction({ label: 'Annuler l’envoi', children: XIcon() }),
      })}
    `,
  })}
  ${Attachment({
    class: 'w-full',
    children: html`
      ${AttachmentMedia({ children: FileCodeIcon() })}
      ${AttachmentContent({
        children: html`
          ${AttachmentTitle({ children: 'message-renderer.tsx' })}
          ${AttachmentDescription({ children: 'TypeScript · 12 KB' })}
        `,
      })}
      ${AttachmentActions({
        children: AttachmentAction({
          label: 'Retirer message-renderer.tsx',
          children: XIcon(),
        }),
      })}
    `,
  })}
</div>`
```

## Exemples

### Un fichier, une image

```ts
Attachment({ name: 'rapport.final.pdf', size: 2_048 })                   // tuile "PDF", "2.0 KB"
Attachment({ name: 'photo.jpg', type: 'image/jpeg', href: '/files/photo.jpg' })
Attachment({
  name: 'schema.png',
  type: 'image/png',
  href: '/files/schema.png',
  previewSrc: '/files/schema.thumb.png',
})
```

La tuile affiche l'extension — jusqu'à quatre lettres après le dernier point, `?` s'il n'y en a pas. Une image a besoin d'une source pour être dessinée en vignette : `previewSrc`, ou `href` faute d'aperçu plus petit. Une image sans l'un ni l'autre est dessinée en pastille de fichier. Sans `href`, la pastille est inerte : pas de lien, rien à ouvrir.

### Supprimable, dans un champ de saisie

Avant l'envoi d'un message, ses fichiers forment une liste que l'utilisateur peut encore modifier :

```ts
import { html, signal } from '@c9up/aurora'
import { Attachment } from '@c9up/nebula'

interface Pending { file: File; preview?: string }

const pending = signal<readonly Pending[]>([])

function add(file: File): void {
  const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
  pending([...pending(), { file, preview }])
}

function remove(item: Pending): void {
  if (item.preview !== undefined) URL.revokeObjectURL(item.preview)
  pending(pending().filter((other) => other !== item))
}

html`<div class="flex flex-wrap gap-2">
  ${() =>
    pending().map((item) =>
      Attachment({
        name: item.file.name,
        size: item.file.size,
        type: item.file.type,
        previewSrc: item.preview,
        onRemove: () => remove(item),
      }),
    )}
</div>`
```

Un fichier pas encore envoyé n'a pas de `href` ; sa vignette vient de `previewSrc`. L'URL d'objet est créée une fois, à l'ajout du fichier, et libérée à son retrait : créée dans l'accesseur, une nouvelle serait fabriquée pour chaque fichier à chaque changement de la liste, et aucune ne serait jamais libérée. Omettez `size` pour un fichier dont la taille n'est pas encore connue.

### Suivre un envoi

Le `state` et le texte sont réactifs : tous deux peuvent suivre une requête. [`createApi` et `Service`](/fr/guides/frontend/aurora/) d'Aurora la mesurent : `api.upload` appelle `onUploadProgress` avec une fraction de `0` à `1`, et `signal` l'interrompt. L'application n'écrit ni `FormData`, ni `XMLHttpRequest`.

```ts
// services/document.ts
import { Service } from '@c9up/aurora/api'
import { api } from './api.js'

interface SendOptions {
  signal: AbortSignal
  onUploadProgress: (fraction: number) => void
}

class DocumentService extends Service {
  prefix = 'document'

  send(file: File, options: SendOptions) {
    return this.api.upload('/documents', { file }, options)
  }
}

export const documentService = new DocumentService(api)
```

```ts
import { component, html, onMount, signal } from '@c9up/aurora'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  type AttachmentState,
  AttachmentTitle,
  XIcon,
} from '@c9up/nebula'
import { documentService } from './services/document.js'

const SentFile = component<{ file: File }>(({ file }) => {
  const state = signal<AttachmentState>('uploading')
  const progress = signal(0)
  const request = new AbortController()

  onMount(() => {
    documentService
      .send(file, {
        signal: request.signal,
        onUploadProgress: (fraction) => {
          progress(fraction)
          // Tout est parti : le serveur n'a pas encore répondu.
          if (fraction === 1) state('processing')
        },
      })
      .then(
        () => state('done'),
        () => state('error'),
      )
    // Quitter la page interrompt la requête.
    return () => request.abort()
  })

  const text = () => {
    if (state() === 'uploading') return `Envoi · ${Math.round(progress() * 100)} %`
    if (state() === 'processing') return 'Traitement…'
    return state() === 'error' ? 'Non envoyé' : 'Envoyé'
  }

  return html`${Attachment({
    state,
    children: html`
      ${AttachmentContent({
        children: html`
          ${AttachmentTitle({ children: file.name })}
          ${AttachmentDescription({ children: text })}
        `,
      })}
      ${AttachmentActions({
        children: () =>
          state() === 'uploading'
            ? AttachmentAction({
                label: `Annuler l’envoi de ${file.name}`,
                onClick: () => request.abort(),
                children: XIcon(),
              })
            : null,
      })}
    `,
  })}`
})
```

Un envoi annulé est rejeté comme un envoi en échec, et finit donc sur `error` ; le bouton disparaît quand il n'y a plus rien à annuler. Pour laisser la personne choisir les fichiers, [FileDropzone](/fr/nebula/components/file-dropzone) fait tout cela à partir du même service.

### Sous un message

```ts
import { html } from '@c9up/aurora'
import { Attachment, Message } from '@c9up/nebula'

Message({
  author: 'Ada',
  children: 'Les deux versions sont jointes.',
  attachments: html`
    ${Attachment({ name: 'brouillon-v1.docx', size: 81_920, href: '/files/1' })}
    ${Attachment({ name: 'brouillon-v2.docx', size: 90_112, href: '/files/2' })}
  `,
})
```

### formatBytes

La mise en forme des tailles est exportée, pour un tableau de fichiers ou une limite d'envoi qui doivent se lire comme les pastilles :

```ts
import { formatBytes } from '@c9up/nebula'

formatBytes(999)                      // "999 B"
formatBytes(1024)                     // "1.0 KB"
formatBytes(9.4 * 1024 * 1024)        // "9.4 MB"
formatBytes(941.3 * 1024 * 1024)      // "941 MB"
formatBytes(-1)                       // ""
```

Une décimale sous 10, aucune au-dessus — « 9.4 MB » est utile, « 941.3 MB » est du bruit. Les unités s'arrêtent au TB. Par défaut, les unités et le séparateur décimal sont ceux de l'anglais. `locale` règle le séparateur décimal, `units` les noms des cinq unités :

```ts
const units = ['o', 'Ko', 'Mo', 'Go', 'To'] as const

formatBytes(1.2 * 1024 * 1024, { locale: 'fr', units })   // "1,2 Mo"
```

Une pastille reçoit le même choix par `formatSize` :

```ts
Attachment({
  name: 'contrat.pdf',
  size: 1_258_291,
  formatSize: (bytes) => formatBytes(bytes, { locale: 'fr', units }),
})
```

## API

### Attachment

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `name` | `string` | — | Obligatoire. Le nom du fichier : l'`alt` de la vignette, et la source de l'extension. |
| `size` | `number` | — | En octets. À omettre pour un fichier pas encore envoyé. |
| `type` | `string` | — | Le type MIME. Tout ce qui commence par `image/` s'affiche en vignette. |
| `href` | `string` | — | Ouvre le fichier. Sans lui, la pastille est inerte. |
| `previewSrc` | `string` | `href` | La source de la vignette, pour une image. |
| `onRemove` | `() => void` | — | Affiche un bouton de suppression, qui l'appelle. |
| `removeLabel` | `(name: string) => string` | `` `Remove ${name}` `` | Le nom accessible du bouton de suppression. |
| `formatSize` | `(bytes: number) => string` | `formatBytes` | Écrit la taille. Servez-vous-en pour afficher la taille dans la langue de la page. |
| `state` | `Reactive<'idle' \| 'uploading' \| 'processing' \| 'error' \| 'done'>` | `'done'` | Où en est le fichier : une bordure en tirets au repos, un nom qui scintille pendant l'envoi ou le traitement, une teinte rouge en cas d'erreur. Écrit dans `data-state`. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | La tuile à côté du nom, ou au-dessus. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la racine. |

Toutes sauf `class` sont lues une seule fois, à la construction.

Avec `children` et sans `name`, `Attachment` est une racine nue pour les parties ci-dessous. Elle prend alors `children: Slot`, `size?: 'default' | 'sm' | 'xs'`, `state`, `orientation` et `class`.

### AttachmentGroup, AttachmentMedia, AttachmentContent, AttachmentTitle, AttachmentDescription, AttachmentActions

Les parties, pour une pièce jointe composée à la main. `AttachmentGroup` est une rangée qui défile et s'arrête sur chaque pièce jointe. `AttachmentMedia` est la tuile, avec `variant?: 'icon' | 'image'` (`'icon'` par défaut). `AttachmentContent` tient `AttachmentTitle` (le nom) et `AttachmentDescription` (une taille, une progression, une erreur). `AttachmentActions` tient les boutons, au-dessus du déclencheur. Chacune prend `children?: Slot` et `class?: Reactive<string>`.

### AttachmentAction

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | L'icône. |
| `label` | `Reactive<string \| undefined>` | — | Pose `aria-label`. Nécessaire en pratique : l'action est une icône. |
| `variant` | variante de Button | `'ghost'` | L'allure. |
| `size` | taille de Button | `'icon-xs'` | La taille. |
| `disabled` | `Reactive<boolean>` | `false` | Pose le `disabled` natif. |
| `onClick` | `(event: MouseEvent) => void` | — | Gestionnaire de clic. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |

### AttachmentTrigger

Posé sur toute la pièce jointe, pour qu'elle forme une seule cible. Un lien avec `href`, un bouton sans.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Un texte caché qui nomme la cible, en général en `sr-only`. |
| `href` | `string` | — | Ouvre le fichier. |
| `label` | `Reactive<string \| undefined>` | — | Pose `aria-label`. |
| `onClick` | `(event: MouseEvent) => void` | — | Gestionnaire de clic. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |

### formatBytes

`formatBytes(bytes: number, options?: { locale?: string; units?: ByteUnits }): string` — un nombre d'octets en unités binaires (`B`, `KB`, `MB`, `GB`, `TB` par défaut) ; une chaîne vide pour une valeur négative ou non finie. `locale` règle le séparateur décimal. `units` remplace les noms des cinq unités, des octets aux téraoctets.

## Accessibilité

Une vignette est un `<img>` dont l'`alt` est le nom du fichier, chargé paresseusement. La tuile d'extension d'une pastille est `aria-hidden` : le nom à côté le dit déjà. Avec `href`, la vignette ou la pastille est un lien, atteint avec <kbd>Tab</kbd> et suivi avec <kbd>Entrée</kbd>.

Le bouton de suppression est un `<button>` natif distinct, nommé `"Remove <name>"` — `"Remove contrat.pdf"`. `removeLabel` remplace ce nom : `` removeLabel: (name) => `Retirer ${name}` ``.
