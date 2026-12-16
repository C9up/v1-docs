# Reasoning

La réflexion du modèle, repliée sous une ligne. La ligne affiche « Réflexion » et miroite pendant que le modèle réfléchit, puis « Réflexion de 5 s ». Elle s'ouvre quand le modèle commence et se ferme une seconde après qu'il a fini. Dès que le lecteur l'ouvre ou la ferme, son choix l'emporte : la ligne ne bouge plus seule.

Tant que le texte n'a pas de premier caractère, la ligne n'est pas un bouton : il n'y a encore rien à ouvrir.

Il repose sur [Trace](/fr/nebula/components/trace). Les noms des pièces et leurs props suivent les AI Elements de Vercel (Apache-2.0). Le texte est rendu en [Markdown](/fr/nebula/components/markdown), comme chez Vercel. Avec `plain: true`, il s'affiche tel qu'il est écrit, avec ses retours à la ligne.

```sh
ream nebula:add reasoning
```

Organisme · `organisms/Reasoning.ts` · [Trace](/fr/nebula/components/trace)

## Utilisation

<Demo name="reasoning" :min-height="460" />

```ts
import { html, signal } from '@c9up/aurora'
import { Bubble, BubbleContent, Button, Markdown, Message, MessageContent, Reasoning, ReasoningContent, ReasoningTrigger } from '@c9up/nebula'

const thought =
  'Le journal du déploiement a trois phases. L’installation prend 38 s et next build 52 s, deux durées normales pour ce dépôt.\n\nL’optimisation des images prend 3 min 50 s. Elle se relance à chaque déploiement, car sa clé de cache contient le hash du commit : le cache ne sert jamais.'
const words = thought.split(/(?<= )/)

// Le nombre de mots écrits ; un de plus que tous une fois la réponse écrite.
const step = signal(words.length + 1)
const round = signal(0)
const busy = (): boolean => step() <= words.length
const thinking = (): boolean => step() < words.length
const text = (): string => words.slice(0, step()).join('')
let timers: ReturnType<typeof setTimeout>[] = []
const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  round(round() + 1)
  step(0)
  const at = [...words.map((_, index) => 40 * (index + 1)), 40 * words.length + 400]
  timers = at.map((time, index) => setTimeout(() => step(index + 1), time))
}

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'Pourquoi le déploiement du checkout est-il si lent ?' }),
      }),
    }),
  })}
  ${() => {
    // Une nouvelle réponse à chaque relecture, avec son propre état ouvert.
    const replayed = round() > 0
    return Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          ${Reasoning({
            isStreaming: thinking,
            // Terminé, il s'affiche ouvert.
            defaultOpen: replayed ? undefined : true,
            // Le serveur l'a mesurée.
            duration: 5,
            children: () => html`
              ${ReasoningTrigger({
                getThinkingMessage: (streaming, duration) =>
                  streaming ? 'Réflexion' : duration === undefined ? 'Réflexion de quelques secondes' : `Réflexion de ${duration} s`,
              })}
              ${ReasoningContent({ children: text })}
            `,
          })}
          ${() =>
            busy()
              ? null
              : Markdown({
                  children:
                    'Le goulot d’étranglement est l’optimisation des images. Basez sa clé de cache sur le lockfile et le dossier des images plutôt que sur le hash du commit : le déploiement devrait passer sous les deux minutes.',
                })}
        `,
      }),
    })
  }}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Rejouer' }))}
</div>`
```

`Reasoning` se construit en `() =>` : son déclencheur et son contenu y lisent son état — voir [composition](/fr/nebula/composition). Les textes par défaut sont en anglais ; `getThinkingMessage` les écrit dans votre langue.

## Exemples

### Durée

Sans `duration`, Reasoning chronomètre lui-même le flux : du moment où `isStreaming` passe à vrai jusqu'à celui où il repasse à faux, arrondi à la seconde supérieure. Quand le serveur l'a mesurée, passez-la :

```ts
Reasoning({ isStreaming, duration: () => message.metadata.reasoningSeconds, children: () => html`…` })
```

### Fermé par défaut

`defaultOpen: false` le fait démarrer fermé et l'empêche de s'ouvrir seul.

### Votre propre pièce

`useReasoning()`, appelé dans une pièce construite à l'intérieur de `Reasoning`, donne `isStreaming`, `isOpen` et `duration` sous forme d'accesseurs.

## API

### Reasoning

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `isStreaming` | `Reactive<boolean>` | `false` | Vrai pendant que le modèle réfléchit. |
| `open` | `Reactive<boolean>` | — | État contrôlé. Vient avec `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelé à chaque changement, automatiques compris. |
| `defaultOpen` | `boolean` | ouvert s'il diffuse | État de départ. `false` l'empêche aussi de s'ouvrir seul. |
| `duration` | `Reactive<number \| undefined>` | mesurée | Les secondes de réflexion. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la Trace. |
| `children` | `Parts` | — | Le déclencheur et le contenu, construits en `() =>`. |

### ReasoningTrigger

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `getThinkingMessage` | `(isStreaming: boolean, duration?: number) => Child` | « Thinking », « Thought for 5s » | Le titre pour un état. |
| `children` | `Slot` | — | Remplace toute la ligne dans le bouton. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes du bouton. |

### ReasoningContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Reactive<string>` | — | La réflexion, au fil du flux, en Markdown. Rien n'est dessiné tant qu'elle est vide. |
| `plain` | `boolean` | `false` | Affiche le texte tel qu'il est écrit, avec ses retours à la ligne (`whitespace-pre-wrap`), au lieu du Markdown. |
| `allowedImagePrefixes`, `allowedLinkPrefixes`, `defaultOrigin` | | | Passés au [Markdown](/fr/nebula/components/markdown) : de quelles URL la réflexion peut charger des images et vers lesquelles elle peut faire des liens. |
| `class` | `Reactive<string>` | — | Sur la boîte en retrait. |

### useReasoning

`useReasoning(): { isStreaming: () => boolean; isOpen: () => boolean; duration: () => number | undefined }`

## Accessibilité

Dès qu'il y a du texte, la ligne est un `<button>` natif avec `aria-expanded` et `aria-controls`. Son nom est le titre : il dit « Réflexion » ou « Réflexion de 5 s ». Un panneau fermé est `hidden`. La réflexion n'est pas une région live : lue mot à mot, elle couvrirait la réponse. Dans un chat, la réponse est dans le journal du [MessageScroller](/fr/nebula/components/message-scroller), qui signale aux lecteurs d'écran qu'elle est en cours d'écriture.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Ouvre ou ferme la réflexion. |
