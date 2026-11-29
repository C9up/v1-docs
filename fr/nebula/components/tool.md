# Tool

Un appel que fait l'agent : lancer une commande, lire un fichier. La ligne suit l'appel de son entrée à sa sortie, y compris les erreurs et les appels qui attendent une approbation.

Un `Tool` est une ligne d'une [Trace](/fr/nebula/components/trace). Pendant l'appel, c'est une ligne qui miroite. Quand son résultat ou son erreur arrive, elle devient une étape qui se déplie sur la sortie, dans un [Code Block](/fr/nebula/components/code-block).

Les parties et leurs props suivent les AI Elements de Vercel (licence Apache 2.0).

```sh
ream nebula:add tool
```

Organisme · `organisms/Tool.ts` · [Trace](/fr/nebula/components/trace) · [Code Block](/fr/nebula/components/code-block)

## Utilisation

<Demo name="tool" :min-height="320" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  Message,
  MessageContent,
  TerminalIcon,
  Tool,
  ToolContent,
  ToolHeader,
  type ToolLabels,
  ToolOutput,
  type ToolState,
  Trace,
} from '@c9up/nebula'

const calls = [
  { command: 'node --version', output: 'v24.18.0' },
  { command: 'npm --version', output: '11.6.2' },
  { command: 'pnpm --version', error: 'command not found: pnpm' },
]
const labels: ToolLabels = { running: 'Exécution de', done: 'Exécuté', error: 'Échec de', denied: 'Refusé' }
const result = (call: (typeof calls)[number]): ToolState => (call.error === undefined ? 'output-available' : 'output-error')
// L'état de chaque appel ; `undefined` avant que l'agent le fasse.
const states = calls.map((call) => signal<ToolState | undefined>(result(call)))
const made = states.map((state) => memo(() => state() !== undefined))
// La Trace est construite une fois, au premier appel, et garde ses lignes.
const anyMade = memo(() => made.some((call) => call()))
const busy = signal(false)
const answered = signal(true)
// Lu à la construction d'une ligne : celles construites pendant une relecture démarrent fermées.
let replaying = false
let timers: ReturnType<typeof setTimeout>[] = []
const at = (ms: number, run: () => void): void => {
  timers.push(setTimeout(run, ms))
}

const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  timers = []
  replaying = true
  busy(true)
  answered(false)
  for (const state of states) state(undefined)
  calls.forEach((call, index) => {
    at(300 + index * 900, () => states[index]?.('input-available'))
    at(1200 + index * 900, () => states[index]?.(result(call)))
  })
  at(3300, () => {
    replaying = false
    answered(true)
    busy(false)
  })
}

const row = (index: number): TemplateResult | null => {
  const call = calls[index]
  const state = states[index]
  if (call === undefined || state === undefined) return null
  return Tool({
    state: () => state() ?? 'input-streaming',
    streaming: busy,
    // Ouvert sur l'échec, sauf s'il vient d'arriver.
    defaultOpen: !replaying && call.error !== undefined,
    children: () => html`
      ${ToolHeader({ title: call.command, labels, icon: TerminalIcon() })}
      ${ToolContent({ children: ToolOutput({ output: call.output, errorText: call.error }) })}
    `,
  })
}

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'Quels gestionnaires de paquets sont installés ?' }),
      }),
    }),
  })}
  ${Message({
    children: MessageContent({
      class: 'gap-4',
      children: html`
        ${() =>
          anyMade()
            ? Trace({ children: calls.map((_, index) => html`${() => (made[index]?.() ? row(index) : null)}`) })
            : null}
        ${() => (answered() ? html`<p>Node 24 et npm 11 sont installés. pnpm ne l’est pas.</p>` : null)}
      `,
    }),
  })}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Rejouer' }))}
</div>`
```

Les parties vont dans `() =>` : elles lisent l'état de l'appel dans le contexte de `Tool`. Voir [composition](/fr/nebula/composition).

## États

`Tool` prend le `state` de la partie de l'AI SDK. Il en tire un statut et un verbe :

| `state` | Ligne | Titre |
|---|---|---|
| `input-streaming`, `input-available` | en cours, tant que `streaming` | Running … |
| `input-streaming`, `input-available` une fois le chat arrêté | erreur | Failed to run … |
| `approval-requested` | rien : demandez avec une [Confirmation](/fr/nebula/components/confirmation) | — |
| `approval-responded` | en cours si approuvé | Running … si approuvé, Denied … sinon |
| `output-available` | terminée, se déplie | Ran … |
| `output-error` | erreur, se déplie | Failed to run … |
| `output-denied` | terminée | Denied … |

Un appel ne se déplie que s'il a un `ToolContent`. Sans lui, il reste une ligne simple.

Un outil qui s'exécute dans le navigateur reste `input-available` jusqu'à ce que vous lui donniez son résultat. Laissez `streaming` à `true` jusque-là, sinon l'appel paraît en échec.

## Exemples

### L'entrée et la sortie

```ts
Trace({
  children: Tool({
    state: part.state,
    children: () => html`
      ${ToolHeader({ type: part.type })}
      ${ToolContent({
        children: html`
          ${ToolInput({ input: part.input })}
          ${ToolOutput({ output: part.output, errorText: part.errorText })}
        `,
      })}
    `,
  }),
})
```

Sans `title`, l'en-tête affiche le nom de l'outil, tiré de `type` : `tool-runCommand` donne `runCommand`. Une chaîne s'affiche telle quelle, le reste en JSON indenté.

### Une autre langue

Les verbes sont en anglais par défaut. `labels` les traduit :

```ts
ToolHeader({
  title: 'pnpm --version',
  labels: { running: 'Exécution de', done: 'Exécuté', error: 'Échec de', denied: 'Refusé' },
})
```

## API

### Tool

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `state` | `Reactive<ToolState>` | — | L'état de la partie de l'AI SDK. |
| `streaming` | `Reactive<boolean>` | `true` | Le chat répond-il encore ? À `false`, un appel sans résultat paraît en échec. |
| `approval` | `Reactive<ToolApproval \| undefined>` | — | L'approbation de l'appel : un appel refusé affiche « Denied … ». |
| `open` | `Reactive<boolean>` | — | État contrôlé. Demande `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelé à chaque bascule. |
| `defaultOpen` | `boolean` | `false` | État de départ, sans contrôle. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la ligne. |
| `children` | `Parts` | — | `ToolHeader` et `ToolContent`, construits dans `() =>`. |

### ToolHeader

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `title` | `Reactive<string>` | le nom de l'outil | Ce que l'appel a fait, après le verbe : la commande, le fichier. |
| `type` | `string` | — | Le `type` de la partie, qui donne le nom de l'outil. |
| `toolName` | `string` | — | Le nom d'un `dynamic-tool`. |
| `labels` | `Partial<ToolLabels>` | `Running`, `Ran`, `Failed to run`, `Denied` | Les verbes : `running`, `done`, `error`, `denied`. |
| `icon` | `Slot` | un terminal | Le glyphe. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la ligne. |

### ToolContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Ce qui se déplie : un `ToolInput`, un `ToolOutput`. |
| `class` | `Reactive<string>` | — | Sur la boîte intérieure, qui porte le trait de gauche. |

### ToolInput

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `input` | `Reactive<unknown>` | — | L'entrée de l'appel. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du bloc de code. |

### ToolOutput

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `output` | `Reactive<unknown>` | — | Le résultat. |
| `errorText` | `Reactive<string \| undefined>` | — | L'erreur, affichée à la place du résultat, en rouge. |
| `children` | `Slot` | — | Votre propre rendu du résultat. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du bloc de code. |

`ToolOutput` n'affiche rien tant qu'il n'y a ni résultat ni erreur.

### toolPhase

`toolPhase(state, streaming?, approval?)` renvoie ce que montre la ligne : `'running'`, `'done'`, `'error'`, `'denied'` ou `'approval'`. Servez-vous-en pour choisir votre propre icône.

## Accessibilité

Le déclencheur est un `<button>` natif avec `aria-expanded` et `aria-controls`, comme dans [Trace](/fr/nebula/components/trace). Un appel en cours n'a pas de déclencheur : il n'y a encore rien à ouvrir.

Une région live polie répète le titre quand il change : un lecteur d'écran entend « Running pnpm --version » devenir « Ran pnpm --version ». Elle se tait quand la ligne apparaît : le lecteur l'atteint, ou le journal d'un [MessageScroller](/fr/nebula/components/message-scroller) la lit.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Ouvre ou ferme la sortie. |
