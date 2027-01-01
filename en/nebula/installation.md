# Installation

```sh
ream add @c9up/nebula --adapter tailwind
```

The `configure()` hook writes `config/nebula.ts` and the stylesheet for the engine you picked, then prints the packages to install and the build command to register. It installs nothing itself and edits no `package.json` of yours.

Changing the engine later: `ream configure @c9up/nebula --adapter unocss`.

## Choose your CSS engine

nebula does not depend on a CSS engine. You install the engine you want, `config/nebula.ts` names it, and nebula generates the matching files and build command. Its one CSS package is `tw-animate-css`, an optional peer dependency that the `tailwind` adapter imports (see [Animations](#animations) below).

```ts
// config/nebula.ts
import { defineConfig } from '@c9up/nebula'

export default defineConfig({
  adapter: 'tailwind',              // 'tailwind' | 'unocss' | 'css'
  paths: {
    components: 'resources/pages',
    css: 'resources/css/app.css',
    output: 'public/app.css',
  },
})
```

`language` is another option: `'js'` or `'ts'`, what `ream nebula:add` copies when the components folder holds neither. See [Owning the source](/en/nebula/owning-the-source). `tokens` and `darkTokens` change the colours and the radius: see [Changing the tokens](#changing-the-tokens).

A tool that reads this file can use the same helpers as nebula's own command, all exported by `@c9up/nebula`: `resolveConfig(config)` fills in the missing paths from `defaultPaths`, `layers` lists the four component layers, and `isLayer(value)` tells whether a string names one.

| Adapter | What it does | You install |
|---|---|---|
| `tailwind` | Tailwind v4, configured in CSS. What shadcn itself targets. | `tailwindcss @tailwindcss/cli tw-animate-css` |
| `unocss` | `presetWind4` — same class syntax, no PostCSS, faster. | `unocss @unocss/cli unocss-preset-animations` |
| `css` | Nothing. nebula ships a prebuilt stylesheet. | — |

All three consume the same class names, which is what lets one set of components serve all of them. See also [Tailwind CSS](/en/guides/frontend/tailwind).

The class names are those of shadcn's **radix-nova** style, the one its site shows. They rely on a few things beyond Tailwind's own utilities: the `data-open:` family of variants, the radius scale up to `rounded-4xl`, a `font-heading` family (set `--heading-font` to change it) and shadcn's utilities `no-scrollbar`, `scroll-fade-*` and `shimmer`. The `tailwind` and `css` adapters provide all of them. Under `unocss`, shadcn's own utilities and keyframes do nothing: a scrollbar shows where it would be hidden, an edge does not fade, a placeholder does not shimmer, and `Accordion` opens and closes without its height animation.

**The `css` adapter's limit, stated plainly.** `nebula.css` is compiled at release time and covers the components as published. Edit a copied component to add a utility nebula never used and nothing emits it — the class silently does nothing. Use it when you take the components as they are; use `tailwind` or `unocss` when you intend to retune them.

A CSS engine with a different authoring model — Panda's recipes, StyleX — cannot go behind this interface: it would need a second version of every component.

## Changing the tokens

The colours, the radius and the heading font are CSS custom properties, defined in `@c9up/nebula/theme.css`. To change some of them, set `tokens` (for the light theme) and `darkTokens` (for `.dark`) in `config/nebula.ts`. A token you leave out keeps nebula's value.

```ts
// config/nebula.ts
export default defineConfig({
  adapter: 'tailwind',
  tokens: {
    primary: 'oklch(0.55 0.2 260)',
    'primary-foreground': 'oklch(0.98 0 0)',
    radius: '0.5rem',
    'heading-font': '"Inter Display", sans-serif',
  },
  darkTokens: {
    primary: 'oklch(0.7 0.15 260)',
  },
})
```

A key is a token name, with or without the leading `--`: `primary` and `--primary` are the same token.

nebula writes these values to `nebula.tokens.css`, in the same folder as your stylesheet (`resources/css/nebula.tokens.css` by default). It holds a `:root { … }` block and a `.dark { … }` block. Your stylesheet is yours and nebula never rewrites it, so the values go into this separate file instead. That file is nebula's: it is rewritten whole each time, so do not edit it.

After changing `tokens` or `darkTokens`, rewrite the file:

```sh
ream nebula:tokens
```

`ream configure @c9up/nebula` rewrites it too.

Each adapter loads the file after nebula's own tokens, so your values win:

| Adapter | Where the file is loaded |
|---|---|
| `tailwind` | `@import "./nebula.tokens.css";` in the stylesheet, after `@import "@c9up/nebula/theme.css";` |
| `unocss` | a preflight in `uno.config.ts`, after the one that reads `theme.css` |
| `css` | `@import "./nebula.tokens.css";` in the stylesheet, after `@import "@c9up/nebula/nebula.css";` |

A stylesheet or `uno.config.ts` generated before nebula 0.2.8 does not load the file. `ream nebula:tokens` and `ream configure` then name the file and print the line to add.

**What a token may hold.** A name is lowercase letters, digits and dashes. A value may not contain `;`, `{`, `}`, `<`, `>`, a backslash, a comment, a line break or an unclosed quote. These characters could end the declaration and add other CSS rules to the generated file. Such an entry stops the command with `E_NEBULA_INVALID_TOKEN`, which names the entry, and nothing is written.

## Zero runtime dependencies

shadcn's radix-nova components stand on Radix, `class-variance-authority`, `lucide-react`, `cmdk`, `sonner`, `vaul`, `embla-carousel-react`, `input-otp`, `react-resizable-panels`, `recharts`, `react-day-picker`, Base UI and `@shadcn/react`. They are React libraries. nebula's components import none of them: a component copied with `ream nebula:add` needs only Aurora.

The package itself depends on `@c9up/flare`, for the errors that the CLI and `configure()` raise. The copied components never import it.

| What shadcn installs | What nebula does |
|---|---|
| `clsx` + `tailwind-merge` | `cn`, already written from scratch in [Aurora](/en/guides/frontend/aurora/) |
| `class-variance-authority` | `lib/cva.ts`, reimplemented, running its result through `cn` |
| Radix UI | `primitives/` — focus trap, dismissable layers, roving focus, type-ahead, presence, portals |
| Radix's positioning (Floating UI) | `primitives/floating.ts` — offset, flip, shift, arrow, available height |
| `@tanstack/react-virtual` | `primitives/virtualList.ts` — fixed or measured sizes, anchoring, `scrollToIndex`, the active item by index ([Virtualization](/en/nebula/virtualization)) |
| `lucide-react` | `lib/icons.ts` — the Lucide icons the components and their examples use, inlined and exported (`CheckIcon`, `XIcon`…) |
| `cmdk` | `organisms/Command.ts` |
| `sonner` | `organisms/Sonner.ts` |
| Base UI | `organisms/Combobox.ts`, `organisms/Toast.ts` |
| `@shadcn/react` | `organisms/MessageScroller.ts`, `organisms/Questionnaire.ts` |
| `vaul` | `organisms/Drawer.ts` |
| `embla-carousel-react` | `organisms/Carousel.ts` — CSS scroll-snap |
| `input-otp` | `molecules/InputOTP.ts` |
| `react-resizable-panels` | `molecules/Resizable.ts` — two panes, one handle |
| `react-day-picker` + `date-fns` | `organisms/Calendar.ts` — `Date` and `Intl` |
| `@tanstack/react-table` (shadcn's data table example) | `organisms/DataTable.ts` — sort, filter, page, select, hide columns |
| `recharts` | `organisms/Chart.ts` — line, area and bar, as inline SVG |
| `react-hook-form` (shadcn's form examples) | Aurora's `form()`, bound by `organisms/Form.ts` |

Several of these are **narrower** than what they replace. [The exact list](/en/nebula/scope) is stated, rather than a reassuring summary.

## Animations

Overlays use shadcn's own class strings: `animate-in`, `fade-out-0`, `zoom-in-95`, `slide-in-from-right`. They come from `tw-animate-css` under Tailwind and from `unocss-preset-animations` under UnoCSS. The generated stylesheet imports the package, and `configure()` lists it among the packages to install. The `css` adapter needs nothing: `nebula.css` already holds them.

Without the package, those classes are not emitted. Overlays then open and close with no animation. Closing still works: a surface that is not animating is removed at once, and one whose animation never ends is removed after a deadline.

To give a surface of your own the same motion, use the class strings `@c9up/nebula` exports. The surface must carry `data-state="open"` or `"closed"`.

| Export | Motion |
|---|---|
| `zoomInOut` | A fade and a scale from 95%, as on popovers, menus and dialogs. |
| `fadeInOut` | A fade alone, as on backdrops. |
| `slideFrom(side)` | A fade and a short slide from `'top'`, `'right'`, `'bottom'` or `'left'`, as on `Sheet`. |

All three turn the animation off when the user asks for reduced motion.

nebula once wrote its own keyframes, used through arbitrary values such as `animate-[nebula-zoom-out_120ms]`. Tailwind compiles an arbitrary value whether the keyframes exist or not. An app without the stylesheet then had overlays that never finished closing: they stayed in the page, invisible, and caught the clicks. A registered utility is simply not emitted, so the same mistake only removes the animation.

## Seeing what re-renders

Aurora can count what an interaction re-runs on a page that uses nebula. This needs `@c9up/aurora` 0.1.59 or later. Turn the counter on in development, before the app renders:

```ts
import { countRerenders } from '@c9up/aurora'

const counter = import.meta.env.DEV ? countRerenders({ highlight: true }) : undefined
```

`highlight: true` outlines each element as it re-renders. After using the page, read the tallies from the console or the code:

| Call | What it returns |
|---|---|
| `counter.counts()` | The re-runs of each kind: `effect`, `memo`, `slot`, `list`, `attribute`, `property`, `setup` |
| `counter.top()` | The elements re-rendered most, most first |
| `counter.setups()` | The component setups that ran most, by function name |

`counter.reset()` starts over, so you can measure a single interaction: reset, type one letter, read `counts()`. `counter.stop()` ends the count.

`effect` counts every binding that ran again, whether it changed the page or not; `attribute` and `property` count only real writes. A keystroke that filters a list makes each option built check whether it still matches: that is expected. A `setup`, a `slot` or a `list` for a change that concerns a single row is worth a look.
