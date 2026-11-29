# Suggestion

Une consigne que la personne envoie à l'agent en un clic. Chaque suggestion est un [Button](/fr/nebula/components/button) en contour, avec la consigne pour libellé. Placez une rangée de suggestions au-dessus du [PromptInput](/fr/nebula/components/prompt-input).

La rangée défile sur le côté quand les suggestions ne tiennent pas. `scroll-fade-x` estompe le bord qui a encore du contenu, et chaque bouton garde son libellé sur une ligne.

```sh
ream nebula:add suggestion
```

Organisme · `organisms/Suggestion.ts` · [button](/fr/nebula/components/button)

## Utilisation

<Demo name="suggestion" :min-height="320" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  Bubble,
  Message,
  MessageContent,
  PlusIcon,
  PromptInput,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  Suggestion,
  Suggestions,
} from '@c9up/nebula'

const suggestions = [
  'Ajouter un sélecteur de thème sombre',
  'Réparer le build qui échoue',
  'Écrire les tests du formulaire',
  'Passer à Next.js 16',
  'Ajouter un état de chargement',
  'Trouver les dépendances inutilisées',
]

const replies: Record<string, string> = {
  'Ajouter un sélecteur de thème sombre':
    'J’ai ajouté un ModeToggle dans l’en-tête du site. Il appelle setTheme de next-themes.',
  // …une réponse par suggestion
}

const turn = signal<{ prompt: string; reply: string } | null>(null)

const send = (prompt: string): void => {
  turn({ prompt, reply: replies[prompt] ?? 'Cette démo ne connaît que les suggestions. Choisissez-en une.' })
}

html`<div class="mx-auto flex w-full max-w-lg flex-col gap-6 py-6 text-sm">
  ${() => {
    const current = turn()
    return current === null
      ? null
      : html`<div class="flex flex-col gap-4">
          ${Message({
            align: 'end',
            children: MessageContent({ children: Bubble({ align: 'end', variant: 'muted', children: current.prompt }) }),
          })}
          ${Message({ children: MessageContent({ children: html`<p>${current.reply}</p>` }) })}
        </div>`
  }}
  <div class="flex flex-col gap-2">
    ${Suggestions({
      label: 'Suggestions',
      children: html`${suggestions.map((suggestion) => Suggestion({ suggestion, onClick: send }))}`,
    })}
    ${PromptInput({
      onSubmit: ({ text }) => send(text.trim()),
      children: () => html`
        ${PromptInputTextarea({ placeholder: 'Demandez à l’agent de modifier votre code…', label: 'Message' })}
        ${PromptInputFooter({
          children: html`
            ${PromptInputButton({ variant: 'outline', class: 'rounded-full', label: 'Joindre des fichiers', children: PlusIcon() })}
            ${PromptInputSubmit({ class: 'ml-auto', label: 'Envoyer' })}
          `,
        })}
      `,
    })}
  </div>
</div>`
```

## Exemples

### Un libellé plus court

`children` remplace le libellé. La consigne envoyée reste `suggestion` :

```ts
Suggestion({ suggestion: 'Trouve les paquets que rien n’importe et retire-les', onClick: send, children: 'Nettoyer les dépendances' })
```

### Avec l'AI SDK

Le libellé est le message. Envoyez-le tel quel :

```ts
Suggestion({ suggestion, onClick: (text) => chat.sendMessage({ text }) })
```

## API

### Suggestions

La rangée. Un `<div role="group">` qui défile sur le côté, sans barre de défilement visible.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les `Suggestion`. |
| `label` | `string` | — | Le nom accessible du groupe, par exemple `'Suggestions'`. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes de la rangée. |

### Suggestion

Une consigne, sous forme de `Button` qui ne rétrécit pas.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `suggestion` | `string` | — | La consigne. C'est le libellé, sauf si `children` est donné. |
| `onClick` | `(suggestion: string) => void` | — | Appelé avec la consigne. |
| `children` | `Slot` | — | Remplace le libellé. |
| `variant` | `ButtonVariants['variant']` | `'outline'` | La variante du bouton. |
| `size` | `ButtonVariants['size']` | `'sm'` | La taille du bouton. |
| `disabled` | `Reactive<boolean>` | — | Désactive le bouton. |
| `class` | `Reactive<string>` | — | Fusionné après `shrink-0`. |

## Accessibilité

Chaque suggestion est un vrai `<button type="button">` : <kbd>Tab</kbd> l'atteint, <kbd>Entrée</kbd> ou <kbd>Espace</kbd> l'envoie. Donnez un `label` à la rangée : un lecteur d'écran annonce alors « Suggestions, groupe » avant le premier bouton. La barre de défilement masquée ne cache rien au clavier : un bouton qui reçoit le focus défile dans la vue.
