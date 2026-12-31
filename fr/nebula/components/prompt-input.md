# PromptInput

Le champ où la personne écrit son message à l'agent. Un `<form>` autour d'un [InputGroup](/fr/nebula/components/input-group) : une zone de texte, une rangée de boutons en dessous, et les fichiers joints en puces [Attachment](/fr/nebula/components/attachment) au-dessus.

Le formulaire garde le texte et les fichiers, et ses parties les lisent. Le bouton d'envoi est donc désactivé tant qu'il n'y a rien à envoyer, Entrée envoie, et le champ et les fichiers sont vidés une fois le message envoyé. Si `onSubmit` lève une erreur ou si sa promesse échoue, ils restent : la personne peut réessayer.

Avant que le script de la page ne tourne, ou s'il échoue, le formulaire est un formulaire classique : il envoie (`method`, `post` par défaut) vers `action`, le texte sous le `name` du champ, et le bouton d'envoi n'est pas désactivé pour un champ vide, puisque le serveur ne connaît pas le texte : c'est lui qui refuse un message vide. Une fois la page hydratée, `onSubmit` prend le relais.

```sh
ream nebula:add prompt-input
```

Organisme · `organisms/PromptInput.ts` · [attachment](/fr/nebula/components/attachment), [dropdown-menu](/fr/nebula/components/dropdown-menu), [input-group](/fr/nebula/components/input-group), [tooltip](/fr/nebula/components/tooltip)

## Utilisation

<Demo name="prompt-input" :min-height="360" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  PlusIcon,
  PromptInput,
  PromptInputAttachments,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  usePromptInputAttachments,
} from '@c9up/nebula'

const model = signal('gpt-5')
const effort = signal('medium')

html`<div class="mx-auto w-full max-w-lg py-6">${PromptInput({
  multiple: true,
  onSubmit: ({ text, files }) => send(text, files),
  children: () => {
    const attachments = usePromptInputAttachments()
    return html`
      ${PromptInputAttachments({ removeLabel: (name) => `Retirer ${name}` })}
      ${PromptInputTextarea({ placeholder: 'Demandez à l’agent de modifier votre code…', label: 'Message' })}
      ${PromptInputFooter({
        children: html`
          ${PromptInputButton({
            variant: 'outline',
            class: 'rounded-full',
            label: 'Joindre des fichiers',
            onClick: () => attachments.openFileDialog(),
            children: PlusIcon(),
          })}
          ${modelMenus(model, effort)}
          ${PromptInputSubmit({ label: 'Envoyer' })}
        `,
      })}
    `
  },
})}</div>`
```

`modelMenus` désigne les deux menus de l'exemple de [ModelSelector](/fr/nebula/components/model-selector). Le premier déclencheur porte `ml-auto` : les deux menus se placent à côté du bouton d'envoi.

## Exemples

### Arrêter pendant la réponse

Donnez `status` et `onStop` au bouton d'envoi. Tant que le statut vaut `submitted` ou `streaming`, il affiche un indicateur puis une icône d'arrêt, son nom devient « Stop », et un clic appelle `onStop` au lieu d'envoyer. Entrée n'envoie pas de second message pendant ce temps.

```ts
PromptInputSubmit({ status: () => chat.status(), onStop: () => chat.stop(), label: 'Envoyer', stopLabel: 'Arrêter' })
```

### Un menu d'actions

`PromptInputActionMenu` est un [DropdownMenu](/fr/nebula/components/dropdown-menu) derrière un bouton rond « plus ». `PromptInputActionAddAttachments` est une ligne prête qui ouvre la sélection de fichiers :

```ts
PromptInputActionMenu({
  children: () => html`
    ${PromptInputActionMenuTrigger({ label: 'Ajouter du contexte' })}
    ${PromptInputActionMenuContent({
      children: () => html`
        ${PromptInputActionAddAttachments({ label: 'Ajouter photos ou fichiers' })}
        ${PromptInputActionMenuItem({ children: html`${GlobeIcon()}Recherche web` })}
      `,
    })}
  `,
})
```

### Les fichiers

Le champ de fichier masqué prend ce que `accept` autorise. Les fichiers viennent aussi d'un collage dans le champ et d'un dépôt sur le formulaire ; `globalDrop` accepte un dépôt n'importe où sur la page. `maxFiles` et `maxFileSize` les limitent, et `onError` dit ce qui a été écarté :

```ts
PromptInput({
  accept: 'image/*,.pdf',
  multiple: true,
  maxFiles: 4,
  maxFileSize: 10 * 1024 * 1024,
  onError: ({ message }) => toast.error(message),
  onSubmit: ({ text, files }) => upload(text, files.map((entry) => entry.file)),
  children: () => html`…`,
})
```

`onSubmit` reçoit chaque `File` tel quel, avec une URL `blob:` pour les aperçus. Retour arrière dans un champ vide retire le dernier fichier.

### Un texte contrôlé

`value` et `onValueChange` confient le texte à l'application, pour remplir le champ depuis ailleurs ou garder un brouillon :

```ts
const draft = signal('')
PromptInput({ value: draft, onValueChange: draft, onSubmit, children: () => html`…` })
```

### Les commandes

[PromptInputCommands](/fr/nebula/components/prompt-input-commands) liste ce qu'un message peut appeler pendant que la personne tape `/`. Placez-le dans le formulaire :

```ts
PromptInput({
  onSubmit: ({ text }) => send(text),
  children: () => html`
    ${PromptInputCommands({ commands: [{ name: 'relire', description: 'Lire les changements' }] })}
    ${PromptInputTextarea({ label: 'Message' })}
  `,
})
```

## API

### PromptInput

Le formulaire, le champ de fichier masqué et l'InputGroup.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `onSubmit` | `(message: PromptInputMessage, event: SubmitEvent) => void \| Promise<void>` | — | Appelé à l'envoi avec `{ text, files }`. |
| `method` | `'post' \| 'get'` | `'post'` | Comment le navigateur envoie le formulaire avant l'hydratation de la page, ou quand son script échoue. |
| `action` | `string` | — | Où va cet envoi. Sans elle, la page courante. |
| `value` | `Reactive<string \| undefined>` | — | Le texte, contrôlé. |
| `defaultValue` | `string` | `''` | Le texte de départ. |
| `onValueChange` | `(value: string) => void` | — | Prévenu à chaque changement du texte. |
| `accept` | `string` | — | Les types de fichiers acceptés : types MIME, `type/*`, `.ext`. |
| `multiple` | `boolean` | `false` | Permet de choisir plusieurs fichiers. |
| `maxFiles` | `number` | — | Le nombre maximal de fichiers. |
| `maxFileSize` | `number` | — | La taille maximale d'un fichier, en octets. |
| `onError` | `(error: PromptInputError) => void` | — | `code` vaut `'accept'`, `'max_file_size'` ou `'max_files'`. |
| `globalDrop` | `boolean` | `false` | Accepte les fichiers déposés n'importe où sur la page. |
| `disabled` | `Reactive<boolean>` | — | Désactive le champ et grise le groupe. |
| `fileInputLabel` | `string` | `'Upload files'` | Le nom du champ de fichier masqué. |
| `children` | `Parts` | — | Les parties, dans un `() =>`. |
| `class` | `Reactive<string>` | — | Les classes du formulaire. |
| `groupClass` | `Reactive<string>` | — | Les classes de l'InputGroup. |

### PromptInputTextarea

Le champ. Il grandit avec son texte jusqu'à `max-h-48`, puis défile.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `placeholder` | `Reactive<string>` | `'What would you like to know?'` | Affiché tant que le champ est vide. |
| `label` | `Reactive<string \| undefined>` | — | Le nom accessible du champ, si aucune étiquette visible ne le nomme. |
| `name` | `string` | `'message'` | Pour un envoi de formulaire natif. |
| `id` | `string` | — | L'identifiant du champ. |
| `disabled` | `Reactive<boolean>` | — | Désactive le champ. |
| `onKeyDown` | `(event: KeyboardEvent) => void` | — | Appelé en premier ; `preventDefault()` empêche l'envoi par Entrée. |
| `class` | `Reactive<string>` | — | Fusionné après `p-3`. |

### PromptInputAttachments

Les fichiers joints, en rangée au-dessus du champ. Sans fichier, la rangée n'est pas rendue.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `(file: () => PromptInputFile) => Child` | une petite puce Attachment | Dessine un fichier. |
| `removeLabel` | `(name: string) => string` | `'Remove <name>'` | Le nom du bouton de retrait. |
| `class` | `Reactive<string>` | — | Les classes de la rangée. |

### PromptInputHeader, PromptInputFooter, PromptInputTools, PromptInputBody

`PromptInputHeader` est l'addon d'InputGroup au-dessus du champ (`block-start`), `PromptInputFooter` celui du dessous (`block-end`). `PromptInputTools` regroupe des boutons dans le pied. `PromptInputBody` regroupe des parties sans ajouter de boîte. Tous prennent `children` et `class`.

### PromptInputButton

Un bouton du pied.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | L'icône ou le texte. |
| `label` | `Reactive<string \| undefined>` | — | `aria-label`. Obligatoire pour une icône. |
| `tooltip` | `string \| PromptInputTooltip` | — | Une infobulle : `{ content, shortcut?, side? }`, au-dessus par défaut. |
| `variant` | `ButtonVariants['variant']` | `'ghost'` | La variante du bouton. |
| `size` | `ButtonVariants['size']` | `'icon-sm'` | `'sm'` pour un bouton avec du texte. |
| `disabled` | `Reactive<boolean>` | — | Désactive le bouton. |
| `onClick` | `(event: MouseEvent) => void` | — | Gestionnaire du clic. |
| `class` | `Reactive<string>` | — | Les classes du bouton. |

### PromptInputSubmit

Le bouton d'envoi, rond. Pendant la génération, avec `onStop`, le bouton d'arrêt.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `status` | `Reactive<'ready' \| 'submitted' \| 'streaming' \| 'error' \| undefined>` | `'ready'` | Choisit l'icône et le rôle du bouton. |
| `onStop` | `() => void` | — | Appelé au lieu d'envoyer pendant la génération. |
| `disabled` | `Reactive<boolean>` | sans texte ni fichier, une fois la page hydratée | Remplace l'état automatique. |
| `label` | `string` | `'Send'` | Le nom au repos. |
| `stopLabel` | `string` | `'Stop'` | Le nom pendant la génération. |
| `variant` | `ButtonVariants['variant']` | `'default'` | La variante du bouton. |
| `size` | `'xs' \| 'sm' \| 'icon-xs' \| 'icon-sm'` | `'icon-sm'` | La taille du bouton. |
| `children` | `Slot` | — | Remplace l'icône. |
| `class` | `Reactive<string>` | — | Fusionné après `rounded-full`. |

### PromptInputActionMenu et ses parties

`PromptInputActionMenu` prend les props de DropdownMenu. `PromptInputActionMenuTrigger` est le bouton rond « plus » (`label` vaut `'Add context'` par défaut, `variant` vaut `'outline'`). `PromptInputActionMenuContent` s'ouvre au-dessus, aligné au début. `PromptInputActionMenuItem` est une ligne de DropdownMenu. `PromptInputActionAddAttachments` est une ligne qui ouvre la sélection de fichiers (`label` vaut `'Add photos or files'` par défaut).

### usePromptInputAttachments(), usePromptInputController()

À appeler pendant la mise en place d'un composant, dans `PromptInput`. `usePromptInputAttachments()` renvoie `files()`, `add(files)`, `remove(id)`, `clear()` et `openFileDialog()`. `usePromptInputController()` renvoie `{ textInput, attachments }`, où `textInput` a `value()`, `setInput(text)` et `clear()`.

## Accessibilité

Le champ est un `<textarea>` : donnez-lui un `label` si rien de visible ne le nomme. Chaque bouton-icône a besoin de son `label`. Le bouton d'envoi est un vrai bouton de soumission : désactivé, <kbd>Tab</kbd> le saute ; son nom suit son rôle (« Envoyer », puis « Arrêter »). En bouton d'arrêt, il est un `type="button"` : un appui arrête et n'envoie rien. Chaque fichier joint a un bouton de retrait nommé d'après le fichier.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> | Envoie, sauf si le bouton d'envoi est désactivé ou si une réponse est en cours. |
| <kbd>Maj</kbd>+<kbd>Entrée</kbd> | Ajoute une ligne. |
| <kbd>Entrée</kbd> pendant une composition | Termine la composition de la méthode de saisie, sans envoyer. |
| <kbd>Retour arrière</kbd> dans un champ vide | Retire le dernier fichier. |
