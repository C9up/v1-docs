# What is narrower than shadcn

nebula follows shadcn's **radix-nova** style. Every component in that style's registry has a counterpart here, and so does the Toast of shadcn's Base UI flavour. Most of them are faithful down to the class strings, the variants, the parts and the ARIA attributes.

The components that shadcn builds by wrapping a third-party library are reimplementations, and some are narrower. This table lists them:

| Component | shadcn | nebula |
|---|---|---|
| [Chart](/en/nebula/components/chart) | Recharts, in full, with `ChartContainer`, `ChartTooltip`, `ChartLegend` and their contents | one `Chart` that takes `data` and `series`: line, area and bar over one categorical axis |
| [DataTable](/en/nebula/components/data-table) | TanStack Table (column grouping, pinning, faceted filters, server-side) | sort, filter, page, select and hide columns, in memory; without `pageSize`, only the rows in view are built |
| [Carousel](/en/nebula/components/carousel) | embla, through `opts` (`loop`…) and `plugins` (autoplay is the `embla-carousel-autoplay` plugin), plus shadcn's own `setApi` and `useCarousel` | scroll-snap; several slides in view through `basis-*` classes, the arrows move one slide; no loop, no autoplay, no `useCarousel` |
| [Command](/en/nebula/components/command) | cmdk, which scores items with a fuzzy match and moves the best ones up | a substring match on the text and the keywords; the items keep their order; `filter` replaces the match |
| [Combobox](/en/nebula/components/combobox) | Base UI's Combobox | one value or several (chips), groups, a clear button, the input in the field or in the popup; no `ComboboxCollection`, no `useComboboxAnchor`, no type-ahead on a closed trigger |
| [Calendar](/en/nebula/components/calendar) | react-day-picker, every selection mode, several months side by side, `CalendarDayButton` | one month, a single date or a range, month and year dropdowns; clicking the chosen day again keeps it |
| [Drawer](/en/nebula/components/drawer) | vaul, in full (snap points, nested drawers) | the four edges and vaul's drag, timings and thresholds; no snap points, no nested drawers |
| [Sonner](/en/nebula/components/sonner) | sonner, in full | sonner's `toast` API and Toaster props, six positions, the stack that fans out on hover, rich colours, `Alt+T`; no swipe to dismiss, no `getHistory`, and `toast.promise` returns `{ id, unwrap }` |
| [Toast](/en/nebula/components/toast) | Base UI's Toast, in full (anchored toasts included) | the manager and its four methods, the stack that fans out on hover, `limit`, timers held on hover, focus and window blur, swipe to dismiss, <kbd>F6</kbd>, priority; no anchored toasts (`positionerProps`), and `data` is `unknown` |
| [Resizable](/en/nebula/components/resizable) | react-resizable-panels: any number of panels, nesting, persisted layouts, collapse to zero | two panes, one handle |
| [ScrollArea](/en/nebula/components/scroll-area) | scrollbars redrawn by Radix, `ScrollBar` | native scrollbars, styled; no `ScrollBar` part |
| [Questionnaire](/en/nebula/components/questionnaire) | fifteen parts over `@shadcn/react`'s questionnaire | one component that takes a `questions` array: linear steps; single choice, multiple choice and free text; required and skippable questions |

Two more components take props where shadcn has parts:

- [NativeSelect](/en/nebula/components/native-select) takes an `options` array, with a `group` per option, where shadcn has `NativeSelectOption` and `NativeSelectOptGroup`.
- [Marker](/en/nebula/components/marker) takes `icon` and `label` where shadcn has `MarkerIcon` and `MarkerContent`.

One of shadcn's entries has no component on purpose. The radix-nova registry keeps a `form` entry with no files: shadcn folded it into `Field`. nebula ships both. `Form` binds Aurora's own form controller.

## The Sidebar

[Sidebar](/en/nebula/components/sidebar) has all of shadcn's parts, `SidebarProvider` and `useSidebar` included. A few things differ:

- the open state is kept in a cookie named `nebula:sidebar`, for a year;
- `collapsible` defaults to `"icon"`;
- the column is a `<nav>`, the navigation landmark, where shadcn has a `<div>`;
- the mobile sheet keeps its close button.

## Beyond shadcn's registry

These thirty-four components are not components in shadcn's registry:

- Radix primitives that shadcn does not wrap: [AccessibleIcon](/en/nebula/components/accessible-icon), [VisuallyHidden](/en/nebula/components/visually-hidden) and [Toolbar](/en/nebula/components/toolbar).
- Components that shadcn builds in its examples or exports from another file: [CommandDialog](/en/nebula/components/command-dialog) (exported by shadcn's `command`), [DataTable](/en/nebula/components/data-table), [DatePicker](/en/nebula/components/date-picker), [DateRangePicker](/en/nebula/components/date-range-picker) and [Typography](/en/nebula/components/typography).
- nebula's own: [Agenda](/en/nebula/components/agenda), [Image](/en/nebula/components/image), [Picture](/en/nebula/components/picture), [PieceMap](/en/nebula/components/piece-map), [PasswordInput](/en/nebula/components/password-input), [PasswordStrength](/en/nebula/components/password-strength), [Markdown](/en/nebula/components/markdown), [Bento](/en/nebula/components/bento), a grid of tiles grounded in Magic UI's BentoGrid, and [CommitGraph](/en/nebula/components/commit-graph), a commit history drawn as a graph, with its parts [CommitGraphCell](/en/nebula/components/commit-graph-cell) and [RefBadge](/en/nebula/components/ref-badge); [Tree](/en/nebula/components/tree), a virtualized tree of data whose children can load, [DiffView](/en/nebula/components/diff-view), a diff of two texts, [LogView](/en/nebula/components/log-view), a log that follows its tail, [VirtualGrid](/en/nebula/components/virtual-grid), a gallery of any length whose columns follow the width, and the form fields [NumberField](/en/nebula/components/number-field), [TimeField](/en/nebula/components/time-field), [DateTimePicker](/en/nebula/components/date-time-picker), [TagsInput](/en/nebula/components/tags-input), [FileDropzone](/en/nebula/components/file-dropzone), [ColorPicker](/en/nebula/components/color-picker), [Rating](/en/nebula/components/rating) and [Stepper](/en/nebula/components/stepper).
- shadcn's [AI Elements](/en/nebula/#ai-elements-21) are recipes in shadcn's docs: each page composes existing components and the reader copies it. nebula makes the twenty-one of them components (twenty organisms and the Chat template), with part names and props after Vercel's AI Elements, where they come from. Nine more come straight from Vercel's AI Elements, which shadcn does not take up: [Artifact](/en/nebula/components/artifact), [Canvas](/en/nebula/components/canvas) and [Node](/en/nebula/components/node), [GeneratedImage](/en/nebula/components/generated-image), [MessageActions](/en/nebula/components/message-actions), [MessageBranch](/en/nebula/components/message-branch), [OpenInChat](/en/nebula/components/open-in-chat), [Shimmer](/en/nebula/components/shimmer) and [WebPreview](/en/nebula/components/web-preview).
- The page templates: [AppShell](/en/nebula/components/app-shell), [AuthLayout](/en/nebula/components/auth-layout) and [SettingsLayout](/en/nebula/components/settings-layout).
