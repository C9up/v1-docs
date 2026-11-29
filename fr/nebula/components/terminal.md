# Terminal

Une commande shell que lance l'agent : un lint, des tests, une compilation. La ligne montre la commande, et sa sortie arrive en dessous pendant qu'elle tourne.

Un `Terminal` est une ligne d'une [Trace](/fr/nebula/components/trace) : une étape qui se déplie sur la sortie, dans un [Code Block](/fr/nebula/components/code-block). Laissée à elle-même, elle s'ouvre à la première sortie pendant que la commande tourne, et se ferme quand la commande se termine. Dès que le lecteur l'ouvre ou la ferme, elle reste comme il l'a laissée.

Les parties et leurs props suivent les AI Elements de Vercel (licence Apache 2.0).

```sh
ream nebula:add terminal
```

Organisme · `organisms/Terminal.ts` · [Trace](/fr/nebula/components/trace) · [Code Block](/fr/nebula/components/code-block)

## Utilisation

<Demo name="terminal" :min-height="560" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  Message,
  MessageContent,
  TerminalIcon,
  Terminal,
  TerminalContent,
  TerminalHeader,
  TerminalTitle,
  Trace,
} from '@c9up/nebula'

const commands = [
  { command: 'pnpm lint', output: ['> acme-chat@0.1.0 lint', '> eslint .'] },
  {
    command: 'pnpm test',
    output: [
      '> acme-chat@0.1.0 test',
      '> vitest run',
      '',
      ' ✓ lib/ai.test.ts (6 tests) 41ms',
      ' ✓ components/chat.test.tsx (9 tests) 212ms',
      '',
      ' Test Files  2 passed (2)',
      '      Tests  15 passed (15)',
    ],
  },
  {
    command: 'pnpm build',
    output: [
      '> acme-chat@0.1.0 build',
      '> next build',
      '',
      '   ▲ Next.js 16.3.0',
      '   Creating an optimized production build ...',
      ' ✓ Compiled successfully in 4.2s',
      ' ✓ Generating static pages (12/12)',
      '',
      'Route (app)                Size  First Load JS',
      '┌ ○ /                     1.9 kB       112 kB',
      '└ ƒ /api/chat              141 B       102 kB',
    ],
  },
]
const outputs = commands.map((entry) => signal(entry.output.join('\n')))
const running = commands.map(() => signal(false))
const started = commands.map(() => signal(true))
const shown = started.map((start) => memo(() => start()))
const anyShown = memo(() => shown.some((start) => start()))
const busy = signal(false)
const answered = signal(true)
let replaying = false
let timers: ReturnType<typeof setTimeout>[] = []

const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  timers = []
  replaying = true
  busy(true)
  answered(false)
  for (const [index] of commands.entries()) {
    started[index]?.(false)
    running[index]?.(false)
    outputs[index]?.('')
  }
  let at = 300
  commands.forEach((entry, index) => {
    timers.push(setTimeout(() => {
      started[index]?.(true)
      running[index]?.(true)
    }, at))
    // La sortie arrive ligne par ligne, comme la commande l'écrit.
    entry.output.forEach((_, line) => {
      at += 200
      timers.push(setTimeout(() => outputs[index]?.(entry.output.slice(0, line + 1).join('\n')), at))
    })
    at += 200
    timers.push(setTimeout(() => running[index]?.(false), at))
  })
  timers.push(setTimeout(() => {
    replaying = false
    answered(true)
    busy(false)
  }, at + 300))
}

const row = (index: number): TemplateResult | null => {
  const entry = commands[index]
  const output = outputs[index]
  const streaming = running[index]
  if (entry === undefined || output === undefined || streaming === undefined) return null
  return Terminal({
    output,
    isStreaming: streaming,
    exitCode: 0,
    // La dernière commande s'ouvre quand la conversation s'affiche en entier.
    defaultOpen: replaying ? undefined : index === commands.length - 1,
    children: () => html`
      ${TerminalHeader({
        children: TerminalTitle({
          icon: TerminalIcon(),
          children: () => (streaming() ? `Exécution de ${entry.command}` : `Exécuté ${entry.command}`),
        }),
      })}
      ${TerminalContent({})}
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
        children: BubbleContent({ children: 'Lancez les vérifications, puis compilez l’application.' }),
      }),
    }),
  })}
  ${Message({
    children: MessageContent({
      class: 'gap-4',
      children: html`
        ${() =>
          anyShown()
            ? Trace({ children: commands.map((_, index) => html`${() => (shown[index]?.() ? row(index) : null)}`) })
            : null}
        ${() => (answered() ? html`<p>Le lint et les tests passent, et la compilation a produit les deux routes.</p>` : null)}
      `,
    }),
  })}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Rejouer' }))}
</div>`
```

Les parties vont dans `() =>` : elles lisent la sortie et l'état dans le contexte de `Terminal`. Voir [composition](/fr/nebula/composition).

## Code de sortie

Une commande qui sort avec un autre code que `0` a échoué. Passez son `exitCode` : la ligne passe en rouge. Écrivez le titre vous-même, par exemple « pnpm lint a échoué avec le code 1 ».

| Commande | Ligne | Titre |
|---|---|---|
| En cours | en cours | Exécution de pnpm build |
| Sortie avec `0` | terminée | Exécuté pnpm build |
| Sortie avec un autre code | erreur | pnpm lint a échoué avec le code 1 |

## Exemples

### Les parties par défaut

Sans `children`, un `Terminal` construit un en-tête avec le titre « Terminal », un bouton de copie et un bouton d'effacement (seulement avec `onClear`), puis la sortie.

```ts
Terminal({ output, isStreaming, onClear: () => output('') })
```

### Des actions à côté de la ligne

Un bouton ne peut pas se trouver dans le déclencheur. Placez les actions dans le `TerminalHeader`, après le `TerminalTitle` :

```ts
Terminal({
  output,
  isStreaming,
  children: () => html`
    ${TerminalHeader({
      children: html`
        ${TerminalTitle({ children: 'pnpm build' })}
        ${TerminalStatus({ children: Spinner({}) })}
        ${TerminalActions({
          children: html`
            ${TerminalCopyButton({ label: 'Copier la sortie', copiedLabel: 'Copiée' })}
            ${TerminalClearButton({ label: 'Effacer la sortie' })}
          `,
        })}
      `,
    })}
    ${TerminalContent({})}
  `,
})
```

`TerminalStatus` ne s'affiche que pendant que la commande tourne.

## API

### Terminal

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `output` | `Reactive<string>` | — | Ce que la commande a écrit jusqu'ici. |
| `isStreaming` | `Reactive<boolean>` | `false` | À `true`, la ligne est en cours et s'ouvre à la première sortie. |
| `exitCode` | `Reactive<number \| undefined>` | — | Tout autre code que `0` passe la ligne en rouge. |
| `autoScroll` | `boolean` | `true` | Garde la fin de la sortie visible pendant qu'elle grandit. |
| `onClear` | `() => void` | — | Affiche `TerminalClearButton`, qui l'appelle. |
| `open` | `Reactive<boolean \| undefined>` | — | État contrôlé. `undefined` laisse la ligne suivre la sortie. |
| `defaultOpen` | `boolean` | — | État de départ, comme si le lecteur l'avait choisi. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelé à chaque bascule. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la ligne. |
| `children` | `Parts` | les parties par défaut | Les parties, construites dans `() =>`. |

### TerminalHeader, TerminalActions, TerminalStatus

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le titre et les boutons ; les boutons ; un spinner. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la partie. |

### TerminalTitle

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | `"Terminal"` | Ce qu'a fait la commande : « Exécuté pnpm build ». |
| `icon` | `Slot` | un terminal | Le glyphe. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la ligne. |

### TerminalContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | la sortie | Des lignes colorées par votre propre surligneur, à la place du texte. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du code (`max-h-64`). |

### TerminalCopyButton

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `onCopy` | `() => void` | — | Appelé une fois la sortie dans le presse-papiers. |
| `onError` | `(error: Error) => void` | — | Appelé quand le presse-papiers manque ou refuse. |
| `timeout` | `number` | `2000` | Durée de l'état « copié », en ms. |
| `label` | `string` | `"Copy output"` | Le nom du bouton. |
| `copiedLabel` | `string` | `"Copied"` | Son nom une fois copié, aussi annoncé. |
| `variant`, `size` | `ButtonVariants` | `"ghost"`, `"icon-xs"` | Comme [Button](/fr/nebula/components/button). |
| `children` | `Slot` | le glyphe de copie | À la place des glyphes. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du bouton. |

### TerminalClearButton

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | `"Clear output"` | Le nom du bouton. |
| `variant`, `size` | `ButtonVariants` | `"ghost"`, `"icon-xs"` | Comme [Button](/fr/nebula/components/button). |
| `children` | `Slot` | une croix | À la place du glyphe. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du bouton. |

Les codes de couleur ANSI ne sont pas dessinés : la sortie s'affiche comme du texte.

## Accessibilité

Le titre est le déclencheur, un `<button>` natif avec `aria-expanded` et `aria-controls`. Les boutons de copie et d'effacement sont à côté, jamais dedans.

La ligne est une région live polie : un lecteur d'écran entend « Exécution de pnpm build » devenir « Exécuté pnpm build ». La sortie n'est pas live : lue pendant qu'elle arrive, elle couvrirait tout le reste. Le code peut prendre le focus pour défiler au clavier.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Ouvre ou ferme la sortie. |
