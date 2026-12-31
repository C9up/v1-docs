# Nebula — the component set

`@c9up/nebula` ports the shadcn/ui set onto [Aurora](/en/guides/frontend/aurora/), organised as atomic design: the same markup, the same classes, the same behaviour, written for a runtime with no build step. The classes are those of shadcn's **radix-nova** style, the one its site shows.

A hundred and forty-one components across four layers, plus the headless behaviour layer that Radix provides to shadcn. Every component in shadcn's registry is here. Forty-four more are not in shadcn's registry, and thirty-two are [AI Elements](#ai-elements-32): the twenty-one that shadcn ships as recipes, nine more of Vercel's, and two of nebula's own, all of them nebula components: [the scope page](/en/nebula/scope#beyond-shadcn-s-registry) lists them.

## Two ways to use it

```ts
// Import it — quickest to try
import { Button, Card, CardHeader } from '@c9up/nebula'

// Or take the source — what the library is really for
// $ ream nebula:add button card
import { Button } from '#pages/atoms/Button.js'
```

`ream nebula:add` copies the component's source into your project and hands it over. No version, no upgrade path, no wrapper to fight when a design needs one class changed. [Owning the source](/en/nebula/owning-the-source) covers what that costs and how `ream nebula:diff` keeps it honest.

## Where to start

- [Installation](/en/nebula/installation) — `ream add`, the CSS engine, what nebula does without any runtime dependency.
- [Owning the source](/en/nebula/owning-the-source) — `nebula:add`, `nebula:list`, `nebula:diff`.
- [Composition and reactivity](/en/nebula/composition) — compound parts, `Parts` thunks, `Reactive<T>` props, no `asChild`.
- [Languages and direction](/en/nebula/languages) — every built-in label as a prop, right-to-left placement.
- [Virtualization](/en/nebula/virtualization) — long lists that build only what is in view, with the keyboard and the server rendering that go with them.
- [What is narrower than shadcn](/en/nebula/scope) — the reimplementations, stated plainly, and the components shadcn's registry does not have.

## Atomic design

shadcn is a flat `ui/` directory. nebula sorts the same components into layers, and the layer is a property of the component: `nebula:add button` knows Button is an atom.

```
resources/pages/
├── lib/          cn, cva, icons, ids, reactive props
├── primitives/   the headless layer — focus, dismissal, placement, presence, virtualization
├── atoms/        one element, composing nothing from nebula
├── molecules/    assembles atoms, or owns state across several elements
├── organisms/    portals, traps focus, floats, or coordinates molecules
└── templates/    page skeletons
```

The rule is composition, not complexity. Slider is an atom though it is interactive, because it is one input. Card is a molecule though it is trivial, because it assembles parts.

## Components

### Atoms (25)

[AccessibleIcon](/en/nebula/components/accessible-icon) ·
[AspectRatio](/en/nebula/components/aspect-ratio) ·
[Avatar](/en/nebula/components/avatar) ·
[Badge](/en/nebula/components/badge) ·
[Button](/en/nebula/components/button) ·
[Checkbox](/en/nebula/components/checkbox) ·
[Direction](/en/nebula/components/direction) ·
[Image](/en/nebula/components/image) ·
[Input](/en/nebula/components/input) ·
[Kbd](/en/nebula/components/kbd) ·
[Label](/en/nebula/components/label) ·
[Marker](/en/nebula/components/marker) ·
[NativeSelect](/en/nebula/components/native-select) ·
[PasswordStrength](/en/nebula/components/password-strength) ·
[Progress](/en/nebula/components/progress) ·
[RefBadge](/en/nebula/components/ref-badge) ·
[ScrollArea](/en/nebula/components/scroll-area) ·
[Separator](/en/nebula/components/separator) ·
[Skeleton](/en/nebula/components/skeleton) ·
[Slider](/en/nebula/components/slider) ·
[Spinner](/en/nebula/components/spinner) ·
[Switch](/en/nebula/components/switch) ·
[Textarea](/en/nebula/components/textarea) ·
[Toggle](/en/nebula/components/toggle) ·
[VisuallyHidden](/en/nebula/components/visually-hidden)

### Molecules (37)

[Accordion](/en/nebula/components/accordion) ·
[Alert](/en/nebula/components/alert) ·
[Attachment](/en/nebula/components/attachment) ·
[Bento](/en/nebula/components/bento) ·
[Breadcrumb](/en/nebula/components/breadcrumb) ·
[Bubble](/en/nebula/components/bubble) ·
[ButtonGroup](/en/nebula/components/button-group) ·
[Card](/en/nebula/components/card) ·
[CodeBlock](/en/nebula/components/code-block) ·
[CodeEditor](/en/nebula/components/code-editor) ·
[Collapsible](/en/nebula/components/collapsible) ·
[CommitGraphCell](/en/nebula/components/commit-graph-cell) ·
[Empty](/en/nebula/components/empty) ·
[Field](/en/nebula/components/field) ·
[InputGroup](/en/nebula/components/input-group) ·
[InputOTP](/en/nebula/components/input-otp) ·
[Item](/en/nebula/components/item) ·
[Markdown](/en/nebula/components/markdown) ·
[Message](/en/nebula/components/message) ·
[NumberField](/en/nebula/components/number-field) ·
[Pagination](/en/nebula/components/pagination) ·
[PasswordInput](/en/nebula/components/password-input) ·
[Picture](/en/nebula/components/picture) ·
[PieceMap](/en/nebula/components/piece-map) ·
[QrCode](/en/nebula/components/qr-code) ·
[RadioGroup](/en/nebula/components/radio-group) ·
[Rating](/en/nebula/components/rating) ·
[Resizable](/en/nebula/components/resizable) ·
[Stepper](/en/nebula/components/stepper) ·
[Table](/en/nebula/components/table) ·
[Tabs](/en/nebula/components/tabs) ·
[TimeField](/en/nebula/components/time-field) ·
[Timeline](/en/nebula/components/timeline) ·
[ToggleGroup](/en/nebula/components/toggle-group) ·
[Toolbar](/en/nebula/components/toolbar) ·
[Trace](/en/nebula/components/trace) ·
[Typography](/en/nebula/components/typography)

### Organisms (44)

[Agenda](/en/nebula/components/agenda) ·
[AlertDialog](/en/nebula/components/alert-dialog) ·
[Calendar](/en/nebula/components/calendar) ·
[Carousel](/en/nebula/components/carousel) ·
[Chart](/en/nebula/components/chart) ·
[ColorPicker](/en/nebula/components/color-picker) ·
[Combobox](/en/nebula/components/combobox) ·
[Command](/en/nebula/components/command) ·
[CommandDialog](/en/nebula/components/command-dialog) ·
[CommitGraph](/en/nebula/components/commit-graph) ·
[ContextMenu](/en/nebula/components/context-menu) ·
[DataTable](/en/nebula/components/data-table) ·
[DatePicker](/en/nebula/components/date-picker) ·
[DateRangePicker](/en/nebula/components/date-range-picker) ·
[DateTimePicker](/en/nebula/components/date-time-picker) ·
[Dialog](/en/nebula/components/dialog) ·
[DiffView](/en/nebula/components/diff-view) ·
[Drawer](/en/nebula/components/drawer) ·
[DropdownMenu](/en/nebula/components/dropdown-menu) ·
[FileDropzone](/en/nebula/components/file-dropzone) ·
[Form](/en/nebula/components/form) ·
[HoverCard](/en/nebula/components/hover-card) ·
[ImageView](/en/nebula/components/image-view) ·
[Kanban](/en/nebula/components/kanban) ·
[LogView](/en/nebula/components/log-view) ·
[MapView](/en/nebula/components/map-view) ·
[Menubar](/en/nebula/components/menubar) ·
[MessageScroller](/en/nebula/components/message-scroller) ·
[NavigationMenu](/en/nebula/components/navigation-menu) ·
[PdfView](/en/nebula/components/pdf-view) ·
[Popover](/en/nebula/components/popover) ·
[Questionnaire](/en/nebula/components/questionnaire) ·
[QuoteSelection](/en/nebula/components/quote-selection) ·
[Select](/en/nebula/components/select) ·
[Sheet](/en/nebula/components/sheet) ·
[Sidebar](/en/nebula/components/sidebar) ·
[Sonner](/en/nebula/components/sonner) ·
[Sortable](/en/nebula/components/sortable) ·
[TabBar](/en/nebula/components/tab-bar) ·
[TagsInput](/en/nebula/components/tags-input) ·
[Toast](/en/nebula/components/toast) ·
[Tooltip](/en/nebula/components/tooltip) ·
[Tree](/en/nebula/components/tree) ·
[VirtualGrid](/en/nebula/components/virtual-grid)

### Templates (3)

[AppShell](/en/nebula/components/app-shell) ·
[AuthLayout](/en/nebula/components/auth-layout) ·
[SettingsLayout](/en/nebula/components/settings-layout)

### AI Elements (32)

Chat, agent and tool-call patterns: shadcn's AI Elements, and nine more of Vercel's (Artifact, Canvas, GeneratedImage, MessageActions, MessageBranch, Node, OpenInChat, Shimmer, WebPreview), made nebula components. MessageQueue and PromptInputCommands are nebula's own.

[Artifact](/en/nebula/components/artifact) ·
[Canvas](/en/nebula/components/canvas) ·
[ChainOfThought](/en/nebula/components/chain-of-thought) ·
[Chat](/en/nebula/components/chat) ·
[Checkpoint](/en/nebula/components/checkpoint) ·
[Confirmation](/en/nebula/components/confirmation) ·
[Context](/en/nebula/components/context) ·
[Conversation](/en/nebula/components/conversation) ·
[FileTree](/en/nebula/components/file-tree) ·
[GeneratedImage](/en/nebula/components/generated-image) ·
[InlineCitation](/en/nebula/components/inline-citation) ·
[MessageActions](/en/nebula/components/message-actions) ·
[MessageBranch](/en/nebula/components/message-branch) ·
[MessageQueue](/en/nebula/components/message-queue) ·
[ModelSelector](/en/nebula/components/model-selector) ·
[Node](/en/nebula/components/node) ·
[OpenInChat](/en/nebula/components/open-in-chat) ·
[Plan](/en/nebula/components/plan) ·
[PromptInput](/en/nebula/components/prompt-input) ·
[PromptInputCommands](/en/nebula/components/prompt-input-commands) ·
[Queue](/en/nebula/components/queue) ·
[Reasoning](/en/nebula/components/reasoning) ·
[Shimmer](/en/nebula/components/shimmer) ·
[Sources](/en/nebula/components/sources) ·
[StackTrace](/en/nebula/components/stack-trace) ·
[Subagent](/en/nebula/components/subagent) ·
[Suggestion](/en/nebula/components/suggestion) ·
[Task](/en/nebula/components/task) ·
[Terminal](/en/nebula/components/terminal) ·
[TestResults](/en/nebula/components/test-results) ·
[Tool](/en/nebula/components/tool) ·
[WebPreview](/en/nebula/components/web-preview)
