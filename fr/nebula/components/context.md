# Context

La part de la fenêtre de contexte du modèle que la conversation utilise. Un petit bouton en contour montre la part utilisée. Quand le pointeur s'y pose, ou quand le bouton reçoit le focus, une carte s'ouvre : les tokens utilisés sur la fenêtre, une barre [Progress](/fr/nebula/components/progress), et une ligne par type de token.

C'est une [HoverCard](/fr/nebula/components/hover-card) autour d'un [Button](/fr/nebula/components/button). Les nombres sont réactifs : l'usage grandit pendant qu'une réponse arrive, et chaque chiffre suit.

```sh
ream nebula:add context
```

Organisme · `organisms/Context.ts` · [button](/fr/nebula/components/button), [hover-card](/fr/nebula/components/hover-card), [progress](/fr/nebula/components/progress)

## Utilisation

<Demo name="context" :min-height="280" />

```ts
import { html } from '@c9up/aurora'
import {
  Context,
  ContextContent,
  ContextContentBody,
  ContextContentHeader,
  ContextInputUsage,
  ContextOutputUsage,
  ContextReasoningUsage,
  ContextTrigger,
  useContextValue,
} from '@c9up/nebula'

const usage = { inputTokens: 8420, outputTokens: 1260, reasoningTokens: 980 }

html`<div class="flex justify-center py-12">${Context({
  usedTokens: usage.inputTokens + usage.outputTokens + usage.reasoningTokens,
  maxTokens: 128_000,
  usage,
  locale: 'fr-FR',
  openDelay: 10,
  closeDelay: 100,
  children: () => {
    const value = useContextValue()
    return html`
      ${ContextTrigger({ children: () => `${value.percent()} du contexte` })}
      ${ContextContent({
        children: html`
          ${ContextContentHeader({ title: 'Contexte', progressLabel: 'Contexte utilisé' })}
          ${ContextContentBody({
            children: html`
              ${ContextInputUsage({ label: 'Entrée' })}
              ${ContextOutputUsage({ label: 'Sortie' })}
              ${ContextReasoningUsage({ label: 'Raisonnement' })}
            `,
          })}
        `,
      })}
    `
  },
})}</div>`
```

## Exemples

### Le coût

nebula n'embarque aucune grille de prix. Calculez le coût dans l'application et passez-le dans `cost` : `ContextContentFooter` l'affiche dans la devise `currency`. Sans coût, le pied ne rend rien :

```ts
Context({
  usedTokens: used,
  maxTokens: 128_000,
  cost: 0.04,
  currency: 'EUR',
  locale: 'fr-FR',
  children: () => html`
    ${ContextTrigger({})}
    ${ContextContent({ children: html`${ContextContentHeader({})}${ContextContentFooter({ label: 'Coût total' })}` })}
  `,
})
```

### Avec l'AI SDK

Lisez l'usage dans les métadonnées du message de l'agent. L'AI SDK n'envoie pas la taille de la fenêtre : réglez `maxTokens` selon le modèle utilisé.

```ts
const usage = () => lastMessage()?.metadata?.usage
Context({
  usedTokens: () => (usage()?.inputTokens ?? 0) + (usage()?.outputTokens ?? 0),
  maxTokens: 128_000,
  usage,
  children: () => html`…`,
})
```

## API

### Context

Les chiffres et la carte de survol. Ne rend aucun élément.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `usedTokens` | `Reactive<number>` | — | Les tokens que la conversation contient. |
| `maxTokens` | `Reactive<number>` | — | La fenêtre de contexte du modèle. |
| `usage` | `Reactive<ContextUsage \| undefined>` | — | `inputTokens`, `outputTokens`, `reasoningTokens`, `cachedInputTokens`, pour les lignes. |
| `modelId` | `Reactive<string \| undefined>` | — | Le modèle concerné, pour vos propres parties. |
| `cost` | `Reactive<number \| undefined>` | — | Le coût total calculé par l'application. |
| `currency` | `string` | `'USD'` | La devise du coût. |
| `locale` | `string` | `'en-US'` | La langue de formatage des nombres. Fixe par défaut : le serveur et le navigateur écrivent le même texte. |
| `openDelay` | `number` | `0` | Attente avant l'ouverture, en ms. |
| `closeDelay` | `number` | `0` | Attente avant la fermeture, en ms. |
| `open`, `defaultOpen`, `onOpenChange` | | | Comme [HoverCard](/fr/nebula/components/hover-card). |
| `children` | `Parts` | — | Le déclencheur et le contenu, dans un `() =>`. |

### ContextTrigger

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | `'8% context'` | Remplace le texte du bouton. |
| `variant` | `ButtonVariants['variant']` | `'outline'` | La variante du bouton. |
| `size` | `ButtonVariants['size']` | `'sm'` | La taille du bouton. |
| `class` | `Reactive<string>` | — | Les classes du bouton. |

### ContextContent

La carte, de 256 px de large, ses sections empilées. Prend `children`, `side`, `align`, `sideOffset` et `class`, comme `HoverCardContent`.

### ContextContentHeader

« Contexte  10,7 k / 128 k », puis la barre.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `title` | `Slot` | `'Context'` | Le texte de la ligne de titre. |
| `progressLabel` | `string` | `'Context used'` | Le nom accessible de la barre. |
| `children` | `Slot` | — | Remplace la ligne de titre et la barre. |
| `class` | `Reactive<string>` | — | Les classes de l'en-tête. |

### ContextContentBody

Les lignes d'usage, empilées. Prend `children` et `class`.

### ContextInputUsage, ContextOutputUsage, ContextReasoningUsage, ContextCacheUsage

Un type de token chacune. Un type absent de l'usage, ou égal à zéro, ne rend rien.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `Slot` | `'Input'`, `'Output'`, `'Reasoning'`, `'Cache'` | Le libellé de la ligne. |
| `children` | `Slot` | — | Remplace la ligne. |
| `class` | `Reactive<string>` | — | Les classes de la ligne. |

### ContextContentFooter

« Coût total  0,04 € », depuis le `cost` de `Context`.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `Slot` | `'Total cost'` | Le libellé de la ligne. |
| `children` | `Slot` | — | Remplace la ligne. |
| `class` | `Reactive<string>` | — | Les classes du pied. |

### useContextValue()

Appelée pendant la mise en place d'un composant, dans `Context`, elle renvoie les chiffres : `usedTokens()`, `maxTokens()`, `usage()`, `modelId()`, `cost()`, `ratio()` (de 0 à 1), `percent()` (`'8 %'`), et `formatTokens(n)`, `formatCost(n)` dans la langue du contexte.

## Accessibilité

Le déclencheur est un vrai `<button>` : <kbd>Tab</kbd> l'atteint, et le focus ouvre la carte comme le pointeur. La carte est un `dialog` nommé par son déclencheur, et la barre un `progressbar` nommé « Context used » (ou votre `progressLabel`), avec sa valeur en pourcentage. <kbd>Échap</kbd> ferme la carte.
