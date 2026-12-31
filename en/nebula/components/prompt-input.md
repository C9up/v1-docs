# PromptInput

The field the person types into to message the agent. A `<form>` around an [InputGroup](/en/nebula/components/input-group): a textarea, a row of buttons under it, and the attached files as [Attachment](/en/nebula/components/attachment) chips above it.

The form holds the text and the files, and its parts read them. So the send button is disabled while there is nothing to send, Enter sends, and the field and the files are cleared once the message is sent. When `onSubmit` throws or its promise rejects, they stay, so the person can try again.

Before the page's script runs, or when it fails, the form is a classic one: it posts (`method`, default `post`) to `action`, with the text under the textarea's `name`, and the send button is not disabled for an empty field, since the server does not know the text: the server refuses an empty message itself. Once hydrated, `onSubmit` takes over.

```sh
ream nebula:add prompt-input
```

Organism · `organisms/PromptInput.ts` · [attachment](/en/nebula/components/attachment), [dropdown-menu](/en/nebula/components/dropdown-menu), [input-group](/en/nebula/components/input-group), [tooltip](/en/nebula/components/tooltip)

## Usage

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
      ${PromptInputAttachments({})}
      ${PromptInputTextarea({ placeholder: 'Ask the agent to change your code...', label: 'Message' })}
      ${PromptInputFooter({
        children: html`
          ${PromptInputButton({
            variant: 'outline',
            class: 'rounded-full',
            label: 'Attach files',
            onClick: () => attachments.openFileDialog(),
            children: PlusIcon(),
          })}
          ${modelMenus(model, effort)}
          ${PromptInputSubmit({})}
        `,
      })}
    `
  },
})}</div>`
```

`modelMenus` is the two menus of [ModelSelector](/en/nebula/components/model-selector)'s usage. The first trigger carries `ml-auto`, so both menus sit next to the send button.

## Examples

### Stop while the reply streams

Give `status` and `onStop` to the send button. While the status is `submitted` or `streaming`, it shows a spinner then a stop icon, its name is "Stop", and a click calls `onStop` instead of sending. Enter does not send a second message meanwhile.

```ts
PromptInputSubmit({ status: () => chat.status(), onStop: () => chat.stop() })
```

### An action menu

`PromptInputActionMenu` is a [DropdownMenu](/en/nebula/components/dropdown-menu) behind a round plus button. `PromptInputActionAddAttachments` is a ready row that opens the file dialog:

```ts
PromptInputActionMenu({
  children: () => html`
    ${PromptInputActionMenuTrigger({ label: 'Add context' })}
    ${PromptInputActionMenuContent({
      children: () => html`
        ${PromptInputActionAddAttachments({})}
        ${PromptInputActionMenuItem({ children: html`${GlobeIcon()}Web Search` })}
      `,
    })}
  `,
})
```

### Files

The hidden file input takes what `accept` allows. Files also come from a paste in the field and from a drop on the form; `globalDrop` takes a drop anywhere on the page. `maxFiles` and `maxFileSize` limit them, and `onError` says what was left out:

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

`onSubmit` gets each `File` as it is, with a `blob:` URL for previews. Backspace in an empty field removes the last file.

### A controlled text

`value` and `onValueChange` give the text to the app, to fill the field from elsewhere or keep a draft:

```ts
const draft = signal('')
PromptInput({ value: draft, onValueChange: draft, onSubmit, children: () => html`…` })
```

### Commands

[PromptInputCommands](/en/nebula/components/prompt-input-commands) lists what a message can call while the person types `/`. Put it inside the form:

```ts
PromptInput({
  onSubmit: ({ text }) => send(text),
  children: () => html`
    ${PromptInputCommands({ commands: [{ name: 'review', description: 'Read the changes' }] })}
    ${PromptInputTextarea({ label: 'Message' })}
  `,
})
```

## API

### PromptInput

The form, the hidden file input and the InputGroup.

| Prop | Type | Default | Description |
|---|---|---|---|
| `onSubmit` | `(message: PromptInputMessage, event: SubmitEvent) => void \| Promise<void>` | — | Called on send with `{ text, files }`. |
| `method` | `'post' \| 'get'` | `'post'` | How the browser posts the form before the page is hydrated, or when its script fails. |
| `action` | `string` | — | Where that post goes. Left out, the current page. |
| `value` | `Reactive<string \| undefined>` | — | The text, controlled. |
| `defaultValue` | `string` | `''` | The starting text. |
| `onValueChange` | `(value: string) => void` | — | Told of every change of the text. |
| `accept` | `string` | — | The file types taken: MIME types, `type/*`, `.ext`. |
| `multiple` | `boolean` | `false` | Lets the dialog pick several files. |
| `maxFiles` | `number` | — | How many files the form holds at most. |
| `maxFileSize` | `number` | — | The largest file taken, in bytes. |
| `onError` | `(error: PromptInputError) => void` | — | `code` is `'accept'`, `'max_file_size'` or `'max_files'`. |
| `globalDrop` | `boolean` | `false` | Takes files dropped anywhere on the page. |
| `disabled` | `Reactive<boolean>` | — | Disables the field and dims the group. |
| `fileInputLabel` | `string` | `'Upload files'` | The hidden file input's name. |
| `children` | `Parts` | — | The parts, in a `() =>`. |
| `class` | `Reactive<string>` | — | The form's classes. |
| `groupClass` | `Reactive<string>` | — | The InputGroup's classes. |

### PromptInputTextarea

The field. It grows with its text up to `max-h-48`, then scrolls.

| Prop | Type | Default | Description |
|---|---|---|---|
| `placeholder` | `Reactive<string>` | `'What would you like to know?'` | Shown while the field is empty. |
| `label` | `Reactive<string \| undefined>` | — | The field's accessible name, when no visible label names it. |
| `name` | `string` | `'message'` | For a native form post. |
| `id` | `string` | — | The field's id. |
| `disabled` | `Reactive<boolean>` | — | Disables the field. |
| `onKeyDown` | `(event: KeyboardEvent) => void` | — | Runs first; `preventDefault()` skips Enter-to-send. |
| `class` | `Reactive<string>` | — | Merged after `p-3`. |

### PromptInputAttachments

The attached files, in a row above the field. With no file, the row is not rendered.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `(file: () => PromptInputFile) => Child` | a small Attachment chip | Draws one file. |
| `removeLabel` | `(name: string) => string` | `'Remove <name>'` | The remove button's name. |
| `class` | `Reactive<string>` | — | The row's classes. |

### PromptInputHeader, PromptInputFooter, PromptInputTools, PromptInputBody

`PromptInputHeader` is the InputGroup addon above the field (`block-start`), `PromptInputFooter` the one under it (`block-end`). `PromptInputTools` clusters buttons in the footer. `PromptInputBody` groups parts without adding a box. All take `children` and `class`.

### PromptInputButton

A button in the footer.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The icon or the text. |
| `label` | `Reactive<string \| undefined>` | — | `aria-label`. Required for an icon. |
| `tooltip` | `string \| PromptInputTooltip` | — | A tooltip: `{ content, shortcut?, side? }`, on top by default. |
| `variant` | `ButtonVariants['variant']` | `'ghost'` | The button's variant. |
| `size` | `ButtonVariants['size']` | `'icon-sm'` | `'sm'` for a button with text. |
| `disabled` | `Reactive<boolean>` | — | Disables the button. |
| `onClick` | `(event: MouseEvent) => void` | — | Click handler. |
| `class` | `Reactive<string>` | — | The button's classes. |

### PromptInputSubmit

The send button, round. While generating with `onStop`, the stop button.

| Prop | Type | Default | Description |
|---|---|---|---|
| `status` | `Reactive<'ready' \| 'submitted' \| 'streaming' \| 'error' \| undefined>` | `'ready'` | Picks the icon and the button's job. |
| `onStop` | `() => void` | — | Called instead of sending while generating. |
| `disabled` | `Reactive<boolean>` | while there is neither text nor a file, once hydrated | Overrides the automatic state. |
| `label` | `string` | `'Send'` | The name while idle. |
| `stopLabel` | `string` | `'Stop'` | The name while generating. |
| `variant` | `ButtonVariants['variant']` | `'default'` | The button's variant. |
| `size` | `'xs' \| 'sm' \| 'icon-xs' \| 'icon-sm'` | `'icon-sm'` | The button's size. |
| `children` | `Slot` | — | Replaces the icon. |
| `class` | `Reactive<string>` | — | Merged after `rounded-full`. |

### PromptInputActionMenu and its parts

`PromptInputActionMenu` takes DropdownMenu's props. `PromptInputActionMenuTrigger` is the round plus button (`label` defaults to `'Add context'`, `variant` to `'outline'`). `PromptInputActionMenuContent` opens on top, aligned at the start. `PromptInputActionMenuItem` is a DropdownMenu item. `PromptInputActionAddAttachments` is a row that opens the file dialog (`label` defaults to `'Add photos or files'`).

### usePromptInputAttachments(), usePromptInputController()

Called during a component's setup inside `PromptInput`. `usePromptInputAttachments()` returns `files()`, `add(files)`, `remove(id)`, `clear()` and `openFileDialog()`. `usePromptInputController()` returns `{ textInput, attachments }`, where `textInput` has `value()`, `setInput(text)` and `clear()`.

## Accessibility

The field is a `<textarea>`: give it a `label` when nothing visible names it. Each icon button needs its `label`. The send button is a real submit button: disabled, it is skipped by <kbd>Tab</kbd>; its name follows its job ("Send", then "Stop"). As the stop button it is a `type="button"`, so a press stops and sends nothing. Each attached file has a remove button named after the file.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> | Sends, unless the send button is disabled or a reply is generating. |
| <kbd>Shift</kbd>+<kbd>Enter</kbd> | Adds a line. |
| <kbd>Enter</kbd> while composing | Ends the input method's composition, and does not send. |
| <kbd>Backspace</kbd> in an empty field | Removes the last file. |
