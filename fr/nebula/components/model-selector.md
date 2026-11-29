# ModelSelector

Un menu qui choisit le modèle utilisé par l'agent. Le déclencheur montre le modèle actuel, le menu regroupe les modèles par fournisseur, et choisir un modèle le coche et ferme le menu. Les mêmes parties choisissent tout ce qui a cette forme : le second menu de la démo choisit l'effort de réflexion de l'agent.

C'est un [DropdownMenu](/fr/nebula/components/dropdown-menu) à lignes radio. Son déclencheur a le style d'un bouton d'[InputGroup](/fr/nebula/components/input-group), pour se placer dans la rangée du bas d'un [PromptInput](/fr/nebula/components/prompt-input).

```sh
ream nebula:add model-selector
```

Organisme · `organisms/ModelSelector.ts` · [dropdown-menu](/fr/nebula/components/dropdown-menu), [input-group](/fr/nebula/components/input-group)

## Utilisation

<Demo name="model-selector" :min-height="360" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorGroup,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorSeparator,
  ModelSelectorTrigger,
  PlusIcon,
  PromptInput,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@c9up/nebula'

const providers = [
  { name: 'OpenAI', models: [{ id: 'gpt-5', name: 'GPT-5' }, { id: 'gpt-5-mini', name: 'GPT-5 mini' }] },
  {
    name: 'Anthropic',
    models: [
      { id: 'claude-sonnet-4-5', name: 'Claude Sonnet 4.5' },
      { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5' },
    ],
  },
]
const models = providers.flatMap((provider) => provider.models)
const efforts = [
  { id: 'low', name: 'Faible' },
  { id: 'medium', name: 'Moyen' },
  { id: 'high', name: 'Élevé' },
]
const nameOf = (list: { id: string; name: string }[], id: string) => list.find((item) => item.id === id)?.name

const model = signal('gpt-5')
const effort = signal('medium')

html`<div class="mx-auto w-full max-w-lg py-6">${PromptInput({
  onSubmit: ({ text }) => send(text),
  children: () => html`
    ${PromptInputTextarea({ placeholder: 'Demandez à l’agent de modifier votre code…', label: 'Message' })}
    ${PromptInputFooter({
      children: html`
        ${PromptInputButton({ variant: 'outline', class: 'rounded-full', label: 'Joindre', children: PlusIcon() })}
        ${ModelSelector({
          children: () => html`
            ${ModelSelectorTrigger({ label: () => `Modèle : ${nameOf(models, model())}`, class: 'ml-auto', children: () => nameOf(models, model()) })}
            ${ModelSelectorContent({
              children: () =>
                ModelSelectorList({
                  value: model,
                  onValueChange: model,
                  children: () => html`${providers.map(
                    (provider, index) => html`
                      ${index > 0 ? ModelSelectorSeparator({}) : null}
                      ${ModelSelectorGroup({
                        heading: provider.name,
                        children: html`${provider.models.map((item) => ModelSelectorItem({ value: item.id, children: item.name }))}`,
                      })}
                    `,
                  )}`,
                }),
            })}
          `,
        })}
        ${ModelSelector({
          children: () => html`
            ${ModelSelectorTrigger({
              children: () => html`<span class="text-muted-foreground">Effort</span>${nameOf(efforts, effort())}`,
            })}
            ${ModelSelectorContent({
              class: 'w-36',
              children: () =>
                ModelSelectorGroup({
                  heading: 'Effort',
                  children: ModelSelectorList({
                    value: effort,
                    onValueChange: effort,
                    children: () => html`${efforts.map((item) => ModelSelectorItem({ value: item.id, children: item.name }))}`,
                  }),
                }),
            })}
          `,
        })}
        ${PromptInputSubmit({ label: 'Envoyer' })}
      `,
    })}
  `,
})}</div>`
```

## Exemples

### Logos

`ModelSelectorLogo` affiche le logo d'un fournisseur, en 12 px, inversé en mode sombre. `ModelSelectorName` contient le nom du modèle et le coupe par des points de suspension s'il est trop long. Servez les logos vous-même : le composant ne charge que le `src` que vous lui donnez.

```ts
ModelSelectorItem({
  value: 'gpt-5',
  children: html`${ModelSelectorLogo({ provider: 'openai', src: '/logos/openai.svg' })}${ModelSelectorName({ children: 'GPT-5' })}`,
})
```

### Avec l'AI SDK

Envoyez le modèle et l'effort avec le message, puis associez-les côté serveur à un modèle et à ses options :

```ts
chat.sendMessage({ text }, { body: { model: model(), effort: effort() } })
```

## API

### ModelSelector

L'état du menu. Ne rend aucun élément.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | État contrôlé. |
| `defaultOpen` | `boolean` | `false` | État de départ, non contrôlé. |
| `onOpenChange` | `(open: boolean) => void` | — | Prévenu à chaque changement. |
| `children` | `Parts` | — | Le déclencheur et le contenu, dans un `() =>`. |

### ModelSelectorTrigger

Le bouton qui ouvre le menu, suivi d'un chevron.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le nom du modèle actuel. |
| `label` | `Reactive<string \| undefined>` | — | Le nom du bouton (`aria-label`), qui remplace son texte pour un lecteur d'écran : écrivez-le en entier, `` () => `Modèle : ${name()}` ``. |
| `variant` | `ButtonVariants['variant']` | `'outline'` | La variante du bouton. |
| `size` | `ButtonVariants['size']` | `'sm'` | `xs`, `sm`, `icon-xs`, `icon-sm` sont les tailles d'InputGroup ; les autres sont celles de Button. |
| `hideChevron` | `boolean` | `false` | Masque le chevron. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes du bouton. |

### ModelSelectorContent

Le panneau du menu.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | La liste, dans un `() =>`. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | Alignement le long du déclencheur. |
| `side` | `Side` | `'bottom'` | Le côté du déclencheur. Bascule quand la place manque. |
| `sideOffset` | `number` | `4` | Écart avec le déclencheur, en px. |
| `class` | `Reactive<string>` | — | Fusionné après `w-48`. |

### ModelSelectorList

Le groupe radio des modèles.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `value` | `Reactive<string \| undefined>` | — | L'identifiant du modèle choisi. |
| `onValueChange` | `(value: string) => void` | — | Appelé avec l'identifiant du modèle choisi. |
| `children` | `Parts` | — | Les groupes et les lignes, dans un `() =>`. |
| `class` | `Reactive<string>` | — | Les classes du groupe. |

### ModelSelectorGroup

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `heading` | `Slot` | — | Le nom du fournisseur, en étiquette du groupe. |
| `children` | `Slot` | — | Les modèles du fournisseur. |
| `class` | `Reactive<string>` | — | Les classes du groupe. |

### ModelSelectorItem

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `value` | `string` | — | L'identifiant du modèle. |
| `children` | `Slot` | — | Le contenu de la ligne. |
| `disabled` | `boolean` | `false` | Ignorée par le clavier et le pointeur. |
| `class` | `Reactive<string>` | — | Les classes de la ligne. |

### ModelSelectorLogo

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `provider` | `string` | — | L'identifiant du fournisseur. L'image s'appelle « &lt;provider&gt; logo ». |
| `src` | `string` | — | L'URL du logo. |
| `class` | `Reactive<string>` | — | Fusionné après `size-3 dark:invert`. |

`ModelSelectorLogoGroup` superpose plusieurs logos et `ModelSelectorName` tronque un nom ; les deux prennent `children` et `class`. `ModelSelectorSeparator` et `ModelSelectorShortcut` sont ceux de DropdownMenu.

## Accessibilité

Le déclencheur est un `<button aria-haspopup="menu">` avec `aria-expanded`. Le panneau est un `menu`, et chaque modèle un `menuitemradio` avec `aria-checked`. Donnez un `label` au déclencheur quand son texte n'est que le modèle : un lecteur d'écran dit alors ce que le menu choisit. Le `label` est le nom entier : il nomme aussi le modèle (« Modèle : GPT-5 »).

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd>, <kbd>Espace</kbd>, <kbd>Flèche bas</kbd> | Sur le déclencheur : ouvre le menu sur la première ligne. |
| <kbd>Flèche bas</kbd>, <kbd>Flèche haut</kbd> | Passe d'une ligne à l'autre. |
| <kbd>Entrée</kbd>, <kbd>Espace</kbd> | Choisit la ligne et ferme le menu. |
| <kbd>Échap</kbd> | Ferme le menu et rend le focus au déclencheur. |
