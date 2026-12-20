# What is narrower than shadcn

nebula follows shadcn's **radix-nova** style. Every component in that style's registry has a counterpart here, and so does the Toast of shadcn's Base UI flavour. Most of them are faithful down to the class strings, the variants, the parts and the ARIA attributes.

The components that shadcn builds by wrapping a third-party library are reimplementations. This table lists them, with what each covers and what it leaves out:

| Component | shadcn | nebula |
|---|---|---|
| [Chart](/en/nebula/components/chart) | Recharts, in full, with `ChartContainer`, `ChartTooltip`, `ChartLegend` and their contents | `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend` and `ChartLegendContent` under the same names; line, area and bar (grouped, stacked, 100%, horizontal) over a category, number or time axis, `PieChart` (pie, donut with centre text), `RadarChart` and `RadialChart`; no gradients, no custom labels per point, and `config` is passed to each part rather than read from a context. Dual axes, brushes, candlesticks, heatmaps and funnels stay out of scope |
| [DataTable](/en/nebula/components/data-table) | TanStack Table (row grouping with aggregates, expandable rows) | sort, filter, page, select and hide columns, grouped headers, pinned columns (up to eight a side), faceted filters, in memory or by the server (manual sorting, filtering and paging); without `pageSize`, only the rows in view are built |
| [Carousel](/en/nebula/components/carousel) | embla, through `opts` (`loop`…) and `plugins` (autoplay is the `embla-carousel-autoplay` plugin), plus shadcn's own `setApi` and `useCarousel` | scroll-snap; several slides in view through `basis-*` classes, `loop`, autoplay with `CarouselPlayPause`, `setApi` and `useCarousel`; no embla plugins |
| [Command](/en/nebula/components/command) | cmdk, which scores items with a fuzzy match and moves the best ones up | the same fuzzy score (`commandScore`), sorted by score, with `shouldFilter`, `shouldSort`, a `filter` that returns a score, `matching: "substring"` and an optional `highlight` of the matched letters, virtualized `CommandItems` included |
| [Combobox](/en/nebula/components/combobox) | Base UI's Combobox | one value or several (chips), groups, a clear button, the input in the field or in the popup, `ComboboxCollection`, `useComboboxAnchor` and type-ahead on a closed trigger (one value only) |
| [Calendar](/en/nebula/components/calendar) | react-day-picker, every selection mode, several months side by side, `CalendarDayButton` | a single date, several dates or a range, several months side by side, month and year dropdowns, `CalendarDayButton`; clicking the chosen day again keeps it |
| [Drawer](/en/nebula/components/drawer) | vaul, in full (snap points, nested drawers) | the four edges, vaul's drag, timings and thresholds, snap points with a keyboard handle, nested drawers; no non-modal mode, no `dismissible`, no custom container |
| [Sonner](/en/nebula/components/sonner) | sonner, in full | sonner's `toast` API and Toaster props, six positions, the stack that fans out on hover, rich colours, `Alt+T`, swipe to dismiss, `getHistory`; `toast.promise` returns `{ id, unwrap }` |
| [Toast](/en/nebula/components/toast) | Base UI's Toast, in full (anchored toasts included) | the manager and its four methods, the stack that fans out on hover, `limit`, timers held on hover, focus and window blur, swipe to dismiss, <kbd>F6</kbd>, priority, anchored toasts (`ToastPositioner`) |
| [Resizable](/en/nebula/components/resizable) | react-resizable-panels: any number of panels, nesting, persisted layouts, collapse to zero | any number of panels, nested groups, collapse, layouts kept in storage or a cookie read on the server |
| [ScrollArea](/en/nebula/components/scroll-area) | scrollbars redrawn by Radix, `ScrollBar` | scrollbars redrawn over native scrolling, `ScrollBar`, the four `type` modes; touch scrolling stays native |
| [Questionnaire](/en/nebula/components/questionnaire) | fifteen parts over `@shadcn/react`'s questionnaire | the fifteen parts, and the `questions` array on top of them: conditional steps (`when`, `next`), number, date, email and scale questions; without script it is a form that posts |

[NativeSelect](/en/nebula/components/native-select) has `NativeSelectOption` and `NativeSelectOptGroup`, as shadcn does, and still takes an `options` array. [Marker](/en/nebula/components/marker) has `MarkerIcon` and `MarkerContent`, and no `asChild`, like every nebula component.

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
