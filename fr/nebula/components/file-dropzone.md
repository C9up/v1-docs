# FileDropzone

Un champ qui reçoit des fichiers, déposés dessus ou choisis dans la boîte de dialogue, et les liste en puces [Attachment](/fr/nebula/components/attachment) : nom, taille, vignette pour une image et bouton de retrait. Avec une fonction `upload`, il envoie chaque fichier dès qu'il le reçoit, avec une barre [Progress](/fr/nebula/components/progress), un bouton d'annulation pendant l'envoi et un bouton pour réessayer en cas d'échec. Sans elle, les fichiers partent avec le formulaire.

Le contrôle est un vrai `<input type="file">`, nommé, atteint avec <kbd>Tab</kbd> comme tout champ. Une fois le script exécuté, ce champ recouvre toute la zone, transparent : un clic n'importe où dans la zone ouvre la boîte de dialogue, et le clavier l'ouvre comme pour un champ de fichier natif. Avant que le script s'exécute, ou s'il échoue, le HTML du serveur montre le champ natif dans la zone, avec son propre bouton et les noms qu'il contient, et le formulaire envoie les fichiers de façon classique.

```sh
ream nebula:add file-dropzone
```

Organisme · `organisms/FileDropzone.ts` · [attachment](/fr/nebula/components/attachment), [progress](/fr/nebula/components/progress)

## Utilisation

<Demo name="file-dropzone" :min-height="420" />

```ts
import { html, signal } from '@c9up/aurora'
import { Field, FieldError, FieldLabel, FileDropzone, fieldIds } from '@c9up/nebula'

const ids = fieldIds()
const error = signal<string | undefined>(undefined)

Field({
  ids,
  invalid: () => error() !== undefined,
  children: () => html`
    ${FieldLabel({ children: 'Pièces jointes' })}
    ${FileDropzone({
      id: ids.control,
      name: 'attachments',
      describedBy: ids.describedBy,
      invalid: () => error() !== undefined,
      accept: 'image/*,.pdf,.txt',
      multiple: true,
      maxFiles: 4,
      maxSize: 5 * 1024 * 1024,
      description: 'Images, PDF ou texte, 5 Mo au plus chacun.',
      upload: (file, options) => documentService.send(file, options),
      onError: (rejected) => error(rejected?.message),
    })}
    ${FieldError({ children: error })}
  `,
})
```

Dans la démo, l'envoi est simulé par une minuterie, et une tentative sur trois perd la connexion à 60 %, pour montrer le bouton « Réessayer ».

## Exemples

### Des fichiers envoyés avec le formulaire

<Demo name="file-dropzone-form" :min-height="300" />

Sans `upload`, la zone de dépôt est un champ de fichier du formulaire. La liste propre au champ est réécrite après chaque changement : elle contient exactement les fichiers affichés, ceux choisis en plusieurs fois ou déposés, moins ceux refusés ou retirés. Le formulaire a besoin de `enctype="multipart/form-data"`, comme pour tout champ de fichier.

```ts
html`<form method="post" action="/apply" enctype="multipart/form-data">
  ${FileDropzone({ name: 'resume', accept: '.pdf', maxSize: 2 * 1024 * 1024, label: 'CV' })}
  ${Button({ type: 'submit', children: 'Postuler' })}
</form>`
```

Sans `multiple`, la zone contient un seul fichier, et un nouveau le remplace, comme avec le champ natif.

### Envoyer les fichiers dès leur ajout

`upload(file, { signal, onProgress })` envoie un fichier et renvoie une promesse :

- `onProgress(fraction)` fait avancer la barre, de `0` à `1`. Tant qu'elle n'a pas été appelée, la barre est vide et le texte indique « Uploading… ».
- `signal` est interrompu quand la personne annule l'envoi ou retire le fichier. Passez-le à `fetch`, ou interrompez votre requête sur son événement `abort`.
- Un rejet marque le fichier en échec, avec le `message` de l'erreur sous son nom, et affiche un bouton qui rappelle `upload`.
- Une chaîne renvoyée par la promesse (un identifiant, une URL) est envoyée avec le formulaire sous le `name` de la zone, dans un champ caché. Une fois le script exécuté, le champ de fichier perd son `name`, pour que les fichiers ne soient pas envoyés une seconde fois.

La signature convient telle quelle à [`createApi` et `Service`](/fr/guides/frontend/aurora/) d'Aurora : une méthode de service passe `signal` et `onProgress` à `api.upload`, qui mesure la progression et annule la requête. L'application n'écrit ni `FormData`, ni `fetch`, ni `XMLHttpRequest`.

```ts
// services/api.ts
import { createApi } from '@c9up/aurora/api'

export const api = createApi()
```

```ts
// services/document.ts
import { Service } from '@c9up/aurora/api'
import type { FileDropzoneUploadOptions } from '@c9up/nebula'
import { api } from './api.js'

class DocumentService extends Service {
  prefix = 'document'

  send(file: File, { signal, onProgress }: FileDropzoneUploadOptions) {
    return this.api.upload('/documents', { file }, { signal, onUploadProgress: onProgress })
  }
}

export const documentService = new DocumentService(api)
```

```ts
FileDropzone({
  multiple: true,
  // Une fonction, et non la méthode elle-même, qui perdrait son `this`.
  upload: (file, options) => documentService.send(file, options),
})
```

Pour transmettre un identifiant ou une URL avec le formulaire, résolvez vers cette chaîne : `.then((document) => document.id)`. Les fichiers déposés ensemble sont envoyés en même temps.

### Dans un formulaire Aurora

`onValueChange` transmet les fichiers retenus après chaque ajout ou retrait, pour les garder dans un `form()` :

```ts
import { form } from '@c9up/aurora'

const application = form({ initial: { resume: [] as readonly File[] }, submit: (values) => post(values) })

FileDropzone({ name: 'resume', onValueChange: (files) => application.set('resume', files) })
```

### Les refus

`accept`, `maxSize` et `maxFiles` sont vérifiés pour chaque fichier, déposé ou choisi : la boîte de dialogue filtre selon `accept`, mais pas un dépôt. Les fichiers valides sont ajoutés, les autres sont écartés, et un seul message dit pourquoi, avec les textes de `labels` (`rejectedType`, `rejectedSize`, `rejectedCount`). `onError` le reçoit avec les fichiers refusés et leur motif, puis `undefined` dès qu'un ajout suivant est entièrement accepté ou qu'un fichier est retiré. Placez-le dans le `FieldError` du `Field`, comme dans l'exemple d'utilisation. Sans `onError`, la zone affiche le message sous elle-même.

### Dans une autre langue

Chaque texte se trouve dans `labels`, et les tailles sont écrites par `formatSize` :

```ts
FileDropzone({
  name: 'pieces',
  multiple: true,
  formatSize: (bytes) => formatBytes(bytes, { locale: 'fr', units: ['o', 'Ko', 'Mo', 'Go', 'To'] }),
  labels: {
    prompt: 'Glissez des fichiers ici ou cliquez pour parcourir',
    dropping: 'Déposez les fichiers ici',
    remove: (name) => `Retirer ${name}`,
    added: (names) => (names.length === 1 ? `${names[0]} ajouté` : `${names.length} fichiers ajoutés`),
    // …
  },
})
```

## API

### FileDropzone

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `id` | `string` | généré | L'id du champ de fichier. Dans un `Field`, passez `ids.control`, pour que le `FieldLabel` le nomme. |
| `name` | `string` | — | Le nom du champ de fichier. Avec `upload`, le nom sous lequel les résultats des envois sont transmis. |
| `accept` | `string` | — | Les types de fichiers acceptés, comme l'`accept` du champ : types MIME, `type/*`, `.ext`. |
| `multiple` | `boolean` | `false` | Accepte plusieurs fichiers. Sans lui, un nouveau fichier remplace celui retenu. |
| `maxSize` | `number` | — | La taille maximale d'un fichier, en octets. |
| `maxFiles` | `number` | — | Le nombre maximal de fichiers retenus, avec `multiple`. |
| `upload` | `(file: File, options: { signal: AbortSignal; onProgress: (fraction: number) => void }) => Promise<unknown>` | — | Envoie chaque fichier dès son ajout. Sans elle, les fichiers partent avec le formulaire. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive le champ et les boutons, et ignore les dépôts. |
| `required` | `boolean` | `false` | Pose le `required` du champ (retiré après hydratation avec `upload`, où le champ reste vide) et `aria-required`. Mettez aussi `required` sur le `Field`, pour sa marque. |
| `invalid` | `Reactive<boolean>` | `false` | Pose `aria-invalid` et colore la zone. |
| `describedBy` | `Reactive<string \| undefined>` | — | Les éléments qui décrivent le champ, comme l'`ids.describedBy` d'un `Field`. L'invite et la `description` s'y ajoutent. |
| `label` | `Reactive<string \| undefined>` | — | Le nom accessible du champ, quand aucun `FieldLabel` ne le nomme. |
| `description` | `Slot` | — | Une ligne sous l'invite : les types et la taille acceptés. |
| `icon` | `Slot` | une flèche d'envoi | Le pictogramme de la zone. |
| `onError` | `(error: FileDropzoneError \| undefined) => void` | — | Appelé quand des fichiers sont écartés (`{ message, rejections }`, chaque refus `{ file, code }` avec `code` valant `'accept'`, `'max_size'` ou `'max_files'`), puis avec `undefined` une fois le problème réglé. |
| `onValueChange` | `(files: readonly File[]) => void` | — | Reçoit les fichiers retenus après chaque ajout ou retrait. |
| `formatSize` | `(bytes: number) => string` | `formatBytes` | Écrit la taille d'un fichier et `maxSize`. |
| `labels` | `Partial<FileDropzoneLabels>` | anglais | Tous les textes, ci-dessous. |
| `class` | `Reactive<string>` | — | Les classes de la racine. |
| `zoneClass` | `Reactive<string>` | — | Les classes de la zone. |

Toutes sauf `disabled`, `invalid`, `describedBy`, `label`, `class` et `zoneClass` sont lues une fois, à la création.

### FileDropzoneLabels

| Texte | Défaut |
|---|---|
| `prompt` | `"Drag files here, or click to browse"` ; un fichier : `"Drag a file here, or click to browse"` |
| `dropping` | `"Drop files here"` ; un fichier : `"Drop the file here"` |
| `remove(name)` | `"Remove <name>"` |
| `cancel(name)` | `"Cancel upload of <name>"` |
| `retry(name)` | `"Retry <name>"` |
| `uploading(percent)` | `"Uploading… 42%"`, ou `"Uploading…"` tant que `percent` vaut `null` |
| `uploadFailed` | `"Upload failed"`, pour une erreur sans message |
| `added(names)` | `"Added <name>"`, ou `"Added 3 files"` |
| `removed(name)` | `"Removed <name>"` |
| `uploaded(name)` | `"<name> uploaded"` |
| `failed(name, message)` | `"Could not upload <name>: <message>"` |
| `rejectedType(names)` | `"<name> is not an accepted file type."`, ou `"2 files are not of an accepted type."` |
| `rejectedSize(names, max)` | `"<name> is larger than 5.0 MB."`, ou `"2 files are larger than 5.0 MB."` |
| `rejectedCount(max)` | `"At most 4 files can be added."`, ou `"Only one file can be added."` |

### Attributs de données

La zone porte `data-dragging="true"` pendant qu'on fait glisser des fichiers au-dessus, `data-invalid`, `data-disabled`, et `data-enhanced="true"` une fois hydratée. Chaque élément de la liste porte `data-status` : `idle` (en attente du formulaire), `uploading`, `done` ou `error` ; le `data-state` de son Attachment suit.

## Accessibilité

Le contrôle est un `<input type="file">` natif : <kbd>Tab</kbd> l'atteint, et <kbd>Espace</kbd> ou <kbd>Entrée</kbd> ouvre la boîte de dialogue. La zone affiche l'anneau de focus autour de lui. Nommez-le avec un `FieldLabel` (passez `ids.control` comme `id`) ou avec `label` ; l'invite et la `description` le décrivent par `aria-describedby`.

Chaque fichier est un élément de liste, avec son nom et sa taille. Ses boutons sont des `<button>` natifs nommés d'après le fichier : « Remove report.pdf », « Cancel upload of report.pdf » pendant l'envoi, « Retry report.pdf » après un échec. La barre de progression est un `progressbar` nommé d'après le fichier, avec sa valeur en pourcentage. Quand un fichier est retiré, le focus revient au champ ; après un nouvel essai, il va au bouton d'annulation du fichier.

Une région live polie (`role="status"`) annonce l'ajout ou le retrait de fichiers, ainsi que la fin ou l'échec d'un envoi. Un refus est annoncé par le `role="alert"` de l'erreur : le `FieldError` du `Field`, ou le message propre à la zone en l'absence d'`onError`. Le champ porte `aria-invalid` avec `invalid`, ou tant que son propre message est affiché.

| Touche | Action |
|---|---|
| <kbd>Tab</kbd> | Passe au champ, puis aux boutons de chaque fichier. |
| <kbd>Espace</kbd> / <kbd>Entrée</kbd> sur le champ | Ouvre la boîte de dialogue des fichiers. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> sur un bouton | Retire le fichier, annule son envoi ou le renvoie. |
