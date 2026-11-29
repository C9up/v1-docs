# StackTrace

An error and its frames, folded under one red line: "Failed: TypeError: …". Opened, it shows the frames, with the framework's frames dimmed so yours stand out. It reads an `Error.stack` text and parses it for you.

It is built on [Trace](/en/nebula/components/trace). A button cannot sit inside the line that opens the frames, which is a button itself: `StackTraceHeader` is the row, `StackTraceError` the line, and `StackTraceActions` sits next to it.

A stack shows your server's file paths. Only send it to the browser in development.

```sh
ream nebula:add stack-trace
```

Organism · `organisms/StackTrace.ts` · [Trace](/en/nebula/components/trace), [Button](/en/nebula/components/button)

## Usage

<Demo name="stack-trace" :min-height="480" />

```ts
import { html } from '@c9up/aurora'
import {
  FileCodeIcon,
  FolderCodeIcon,
  parseStackTrace,
  TerminalIcon,
  StackTrace,
  StackTraceContent,
  StackTraceError,
  StackTraceErrorMessage,
  StackTraceErrorType,
  StackTraceFrames,
  StackTraceHeader,
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@c9up/nebula'

const stack = `TypeError: Cannot read properties of undefined (reading 'email')
    at seedUsers (prisma/seed.ts:27:34)
    at main (prisma/seed.ts:51:9)
    at Module._compile (node:internal/modules/cjs/loader:1554:14)
    at Object.transformer (node_modules/tsx/dist/register.cjs:3:1104)
    at Module.load (node:internal/modules/cjs/loader:1289:32)
    at process.processTicksAndRejections (node:internal/process/task_queues:105:5)`

const frames = parseStackTrace(stack).frames
const appFrames = frames.filter((frame) => !frame.isInternal)
const internalCount = frames.length - appFrames.length

StackTrace({
  trace: stack,
  defaultOpen: true,
  children: () => html`
    ${StackTraceHeader({ children: StackTraceError({ icon: TerminalIcon() }) })}
    ${StackTraceContent({
      children: html`
        <p class="font-mono text-xs text-destructive">${StackTraceErrorType({})}${StackTraceErrorMessage({})}</p>
        ${Trace({
          children: html`
            ${appFrames.map(
              (frame) => html`<a href="${`#${frame.filePath}:${frame.lineNumber}`}">${TraceLine({
                children: html`
                  ${TraceIcon({ children: FileCodeIcon() })}
                  ${TraceTitle({ children: `${frame.functionName} in ${frame.filePath}:${frame.lineNumber}` })}
                `,
              })}</a>`,
            )}
            ${TraceCollapsible({
              children: () => html`
                ${TraceCollapsibleTrigger({
                  children: TraceLine({
                    children: html`
                      ${TraceIcon({ children: FolderCodeIcon() })}
                      ${TraceTitle({ children: `${internalCount} framework frames` })}
                    `,
                  }),
                })}
                ${TraceCollapsibleContent({ children: StackTraceFrames({ showAppFrames: false }) })}
              `,
            })}
          `,
        })}
      `,
    })}
  `,
})
```

The demo shows it in a chat: the agent ran two commands and the second one threw. Your own frames become links that open the file at the line; the framework's frames fold into a line of their own. `StackTrace` goes in `() =>`: its parts read the parsed stack from its context — see [composition](/en/nebula/composition).

## Examples

### The frames, with a copy button

`StackTraceFrames` lists every frame, the framework's dimmed. Given `onFilePathClick`, each file path becomes a button that calls it:

```ts
StackTrace({
  trace: error.stack ?? String(error),
  onFilePathClick: (path, line, column) => openInEditor(path, line, column),
  children: () => html`
    ${StackTraceHeader({
      children: html`
        ${StackTraceError({})}
        ${StackTraceActions({ children: StackTraceCopyButton({}) })}
      `,
    })}
    ${StackTraceContent({ children: StackTraceFrames({}) })}
  `,
})
```

### From an AI SDK tool error

When a tool throws, its part is `output-error`. Send `error.stack` as its text, in development only, and pass it as `trace`.

## API

### StackTrace

| Prop | Type | Default | Description |
|---|---|---|---|
| `trace` | `Reactive<string>` | — | The stack, as `Error.stack` writes it. |
| `open` | `Reactive<boolean>` | — | Controlled state. Requires `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every toggle. |
| `defaultOpen` | `boolean` | `false` | Starting state when uncontrolled. |
| `onFilePathClick` | `(filePath: string, line?: number, column?: number) => void` | — | Turns each frame's file path into a button that calls it. |
| `class` | `Reactive<string>` | — | Merged with the column's classes. |
| `children` | `Parts` | — | The header and the content, built in `() =>`. |

### StackTraceHeader

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | a `StackTraceError` | The line, then the actions. |
| `class` | `Reactive<string>` | — | Merged with the row's classes. |

### StackTraceError

| Prop | Type | Default | Description |
|---|---|---|---|
| `prefix` | `Slot` | `"Failed: "` | Before the error. |
| `icon` | `Slot` | a circled "!" | The glyph before the title. |
| `children` | `Slot` | the type and the message | The title after the prefix. |
| `class` | `Reactive<string>` | — | Merged with the trigger's classes. |

### StackTraceErrorType, StackTraceErrorMessage

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | from the stack | `StackTraceErrorType` writes "TypeError: ", colon included; nothing when the error names no type. |
| `class` | `Reactive<string>` | — | Merged with the span's classes. |

### StackTraceActions

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | Buttons beside the line. |
| `class` | `Reactive<string>` | — | Merged with the group's classes. |

### StackTraceCopyButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `onCopy` | `() => void` | — | Called after a copy. |
| `onError` | `(error: Error) => void` | — | Called when the clipboard refuses. |
| `timeout` | `number` | `2000` | Milliseconds the check mark stays. |
| `label` | `string` | `"Copy stack trace"` | The button's name. |
| `copiedLabel` | `string` | `"Copied"` | Its name, and what is announced, after a copy. |
| `children` | `Slot` | copy / check icon | Replaces the icon. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### StackTraceContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | What the line opens. |
| `class` | `Reactive<string>` | — | On the inner box. Give a `max-h-*` class to cap its height. |

### StackTraceFrames

| Prop | Type | Default | Description |
|---|---|---|---|
| `showInternalFrames` | `Reactive<boolean>` | `true` | Lists the frames from `node_modules` and Node. |
| `showAppFrames` | `Reactive<boolean>` | `true` | Lists your own frames. |
| `emptyLabel` | `string` | `"No stack frames"` | Shown when no frame is listed. |
| `class` | `Reactive<string>` | — | Merged with the list's classes. |

`StackTraceExpandButton` draws nothing: the whole line opens the frames, and its chevron already turns. It is there so code written for Vercel's AI Elements keeps working.

### parseStackTrace

`parseStackTrace(stack)` returns `{ errorType, errorMessage, error, frames, raw }`. Each frame has `raw`, `functionName`, `filePath`, `lineNumber`, `columnNumber` and `isInternal` (from `node_modules` or Node's own modules).

## Accessibility

The line is a native `<button>` with `aria-expanded` and `aria-controls`; its title says what failed, and the content repeats the full error, since the title is cut to one line. The actions sit outside it, in a `group`. The copy button is named, and a polite live region announces "Copied". A file path button is a real button, focusable and named by the path.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes the frames. |
