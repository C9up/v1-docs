# Separator

A one-pixel rule between two pieces of content, horizontal or vertical. It is decorative by default: most lines on a screen are drawing, not structure, and a screen reader that announced each line between two toolbar buttons as a boundary would be announcing noise. Pass `decorative: false` when the line really does split the page into sections.

```sh
ream nebula:add separator
```

Atom · `atoms/Separator.ts` · no dependencies

## Usage

<Demo name="separator" />

```ts
import { html } from '@c9up/aurora'
import { Separator } from '@c9up/nebula'

html`<div class="flex max-w-sm flex-col gap-4 text-sm">
  <div class="flex flex-col gap-1.5">
    <div class="leading-none font-medium">nebula</div>
    <div class="text-muted-foreground">The Foundation for your Design System</div>
  </div>
  ${Separator({})}
  <div>A set of beautifully designed components that you can customize, extend, and build on.</div>
</div>`
```

## Examples

### Vertical

A vertical separator stretches to the height of its row (`self-stretch`), so the row needs one.

```ts
import { html } from '@c9up/aurora'
import { Separator } from '@c9up/nebula'

html`<div class="flex h-5 items-center gap-4 text-sm">
  <a href="/blog">Blog</a>
  ${Separator({ orientation: 'vertical' })}
  <a href="/docs">Docs</a>
  ${Separator({ orientation: 'vertical' })}
  <a href="/source">Source</a>
</div>`
```

`class: 'h-4'` gives a vertical rule a fixed height instead. Its thickness — `w-px` upright, `h-px` lying down — is set under an orientation variant, which comes after a plain utility: change it under a variant too, as `class: 'data-[orientation=vertical]:w-0.5'`.

### A real boundary

Between two parts of a page a reader should know apart — the settings that shape the account, then the ones that delete it:

```ts
html`<section>${accountSettings}</section>
${Separator({ decorative: false, class: 'my-6' })}
<section>${dangerZone}</section>`
```

The separator draws a line and nothing else: the space around it comes from `class` or from the parent's `gap`.

### Following the layout

`orientation` takes an accessor, for a rule that turns with its row:

```ts
Separator({ orientation: () => (wide() ? 'vertical' : 'horizontal') })
```

## API

### Separator

| Prop | Type | Default | Description |
|---|---|---|---|
| `orientation` | `Reactive<'horizontal' \| 'vertical'>` | `'horizontal'` | Horizontal is 1 px tall and full width; vertical is 1 px wide and stretches to its row's height. Also written to `data-orientation`. |
| `decorative` | `Reactive<boolean>` | `true` | `false` exposes it to assistive technology as a real boundary. |
| `class` | `Reactive<string>` | — | Merged last. The 1 px thickness is set under an orientation variant: change it under `data-[orientation=…]:`. |

## Accessibility

Decorative, the separator is `role="none"` and nothing is announced. With `decorative: false` it is `role="separator"`, with `aria-orientation="vertical"` when it stands upright (horizontal is the role's default, so it is not written), which a screen reader reports as a boundary between the content before and after it. It is never focusable and handles no key.
