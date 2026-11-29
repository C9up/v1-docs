# Confirmation

Demande un oui ou un non avant qu'un outil s'exécute. La question est un [Item](/fr/nebula/components/item) en contour avec les boutons Refuser et Approuver. Une fois la réponse donnée, l'appel peut devenir une ligne [Tool](/fr/nebula/components/tool).

Les parties et leurs props suivent les AI Elements de Vercel (licence Apache 2.0).

```sh
ream nebula:add confirmation
```

Organisme · `organisms/Confirmation.ts` · [Item](/fr/nebula/components/item) · [Button](/fr/nebula/components/button) · [Tool](/fr/nebula/components/tool)

## Utilisation

<Demo name="confirmation" :min-height="320" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  CircleCheckIcon,
  Confirmation,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationMedia,
  ConfirmationTitle,
  LoaderCircleIcon,
  Message,
  MessageContent,
  TerminalIcon,
  Tool,
  type ToolApproval,
  ToolHeader,
  type ToolState,
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@c9up/nebula'

const command = 'rm -rf dist'
const reasoning =
  'La sortie de compilation se trouve dans dist. La supprimer est définitif : je dois demander avant de lancer la commande.'
const sent = signal(false)
const thinking = signal<'hidden' | 'running' | 'done'>('hidden')
const state = signal<ToolState | undefined>(undefined)
const approval = signal<ToolApproval | undefined>(undefined)
const reply = signal<string | undefined>(undefined)
const busy = signal(false)
// Le raisonnement est ouvert pendant qu'il tourne, puis se ferme, sauf choix du lecteur.
const thoughtOpen = signal<boolean | undefined>(undefined)
let timers: ReturnType<typeof setTimeout>[] = []
const at = (ms: number, run: () => void): void => {
  timers.push(setTimeout(run, ms))
}

const send = (): void => {
  sent(true)
  busy(true)
  at(600, () => thinking('running'))
  at(1900, () => thinking('done'))
  at(2300, () => {
    approval({ id: 'approval-1' })
    state('approval-requested')
    busy(false)
  })
}
const answer = (approved: boolean): void => {
  approval({ id: 'approval-1', approved })
  state(approved ? 'approval-responded' : 'output-denied')
  busy(true)
  if (approved) at(500, () => state('output-available'))
  at(1100, () => {
    reply(approved ? 'Le dossier dist est supprimé.' : 'D’accord, je laisse le dossier dist en place.')
    busy(false)
  })
}
const reset = (): void => {
  for (const timer of timers) clearTimeout(timer)
  timers = []
  sent(false)
  thinking('hidden')
  thoughtOpen(undefined)
  state(undefined)
  approval(undefined)
  reply(undefined)
  busy(false)
}

const thought = memo(() => thinking() !== 'hidden')
const stage = memo(() => {
  const current = state()
  return current === undefined ? 'none' : current === 'approval-requested' ? 'ask' : 'line'
})

const reasoningRow = (): TemplateResult =>
  Trace({
    children: TraceCollapsible({
      open: () => thoughtOpen() ?? thinking() === 'running',
      onOpenChange: thoughtOpen,
      children: () => html`
        ${TraceCollapsibleTrigger({
          children: TraceLine({
            status: () => (thinking() === 'running' ? 'running' : undefined),
            children: html`
              ${TraceIcon({ children: () => (thinking() === 'running' ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon()) })}
              ${TraceTitle({ children: () => (thinking() === 'running' ? 'Réflexion' : 'Réflexion terminée') })}
            `,
          }),
        })}
        ${TraceCollapsibleContent({ class: 'whitespace-pre-wrap', children: reasoning })}
      `,
    }),
  })

// Une approbation en attente est une question, pas une activité : elle se place hors de la Trace.
const question = (): TemplateResult =>
  Confirmation({
    state: () => state() ?? 'input-available',
    approval,
    children: () => html`
      ${ConfirmationMedia({ children: TerminalIcon() })}
      ${ConfirmationTitle({ children: `Lancer ${command} ?`, description: 'La commande s’exécute dans ce projet.' })}
      ${ConfirmationActions({
        children: html`
          ${ConfirmationAction({ variant: 'outline', onClick: () => answer(false), children: 'Refuser' })}
          ${ConfirmationAction({ onClick: () => answer(true), children: 'Approuver' })}
        `,
      })}
    `,
  })

const line = (): TemplateResult =>
  Trace({
    children: Tool({
      state: () => state() ?? 'input-available',
      approval,
      children: () =>
        ToolHeader({
          title: command,
          labels: { running: 'Exécution de', done: 'Exécuté', error: 'Échec de', denied: 'Refusé' },
          icon: TerminalIcon(),
        }),
    }),
  })

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${() =>
    sent()
      ? Message({
          align: 'end',
          children: MessageContent({
            children: Bubble({
              align: 'end',
              variant: 'muted',
              composed: true,
              children: BubbleContent({ children: 'Nettoyez le dossier de compilation.' }),
            }),
          }),
        })
      : null}
  ${() =>
    thought()
      ? Message({
          children: MessageContent({
            class: 'gap-4',
            children: html`
              ${reasoningRow()}
              ${() => {
                const current = stage()
                return current === 'ask' ? question() : current === 'line' ? line() : null
              }}
            `,
          }),
        })
      : null}
  ${() => {
    const text = reply()
    return text === undefined ? null : Message({ children: MessageContent({ children: html`<p>${text}</p>` }) })
  }}
  ${() =>
    busy()
      ? null
      : Button({
          variant: 'outline',
          size: 'sm',
          class: 'mt-auto self-start',
          onClick: () => (sent() ? reset() : send()),
          children: () => (sent() ? 'Réinitialiser' : 'Envoyer le message'),
        })}
</div>`
```

Les parties vont dans `() =>` : elles lisent l'état dans le contexte de `Confirmation`. Voir [composition](/fr/nebula/composition).

Avec l'AI SDK, répondez avec l'identifiant de l'approbation : `addToolApprovalResponse({ id: part.approval.id, approved: true })`. Approuver fait arriver la sortie de l'outil ; refuser fait arriver `output-denied`.

## Quand elle s'affiche

`Confirmation` s'affiche dès que l'appel a une `approval` et a dépassé son entrée. `ConfirmationActions` ne s'affiche que tant que `state` vaut `"approval-requested"`.

La démo remplace la question par une ligne `Tool` une fois la réponse donnée. Vous pouvez aussi garder l'item et dire ce qui a été répondu :

```ts
Confirmation({
  state: part.state,
  approval: part.approval,
  children: () => html`
    ${ConfirmationTitle({
      children: html`
        ${ConfirmationRequest({ children: 'Lancer rm -rf dist ?' })}
        ${ConfirmationAccepted({ children: 'Vous avez approuvé rm -rf dist.' })}
        ${ConfirmationRejected({ children: 'Vous avez refusé rm -rf dist.' })}
      `,
    })}
    ${ConfirmationActions({ children: html`…` })}
  `,
})
```

## API

### Confirmation

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `state` | `Reactive<ToolState>` | — | L'état de la partie de l'AI SDK. |
| `approval` | `Reactive<ToolApproval \| undefined>` | — | L'approbation de l'appel. Rien ne s'affiche sans elle. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de l'item. |
| `children` | `Parts` | — | Les parties, construites dans `() =>`. |

### ConfirmationMedia

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le glyphe de l'outil. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du média. |

### ConfirmationTitle

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | La question : « Lancer rm -rf dist ? ». |
| `description` | `Child` | — | Une ligne dessous : ce que fera l'appel. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du contenu. |

### ConfirmationRequest, ConfirmationAccepted, ConfirmationRejected

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Affiché pendant que la question attend, une fois approuvé, une fois refusé. |

### ConfirmationActions

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les `ConfirmationAction`. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes des actions. |

### ConfirmationAction

Un [Button](/fr/nebula/components/button), `size: "sm"` par défaut. Il prend les mêmes props.

## Accessibilité

L'item porte `role="alert"` : l'agent s'est arrêté et attend, et un lecteur d'écran le dit quand la question apparaît. Le focus ne bouge pas ; les boutons viennent ensuite dans l'ordre de tabulation. Nommez la commande dans la question, pour qu'elle se comprenne seule.

| Touche | Action |
|---|---|
| <kbd>Tab</kbd> | Passe à Refuser, puis à Approuver. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Répond (le clic du bouton natif). |
