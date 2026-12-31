# Nebula — le jeu de composants

`@c9up/nebula` porte l'ensemble shadcn/ui sur [Aurora](/fr/guides/frontend/aurora/), rangé en design atomique : même balisage, mêmes classes, même comportement, écrits pour un runtime sans étape de build. Les classes sont celles du style **radix-nova** de shadcn, celui que montre son site.

Cent quarante et un composants sur quatre couches, plus la couche de comportement sans habillage que Radix fournit à shadcn. Tous les composants du registre de shadcn sont là. Quarante-quatre autres ne sont pas dans son registre, et trente-deux sont des [AI Elements](#ai-elements-32) : les vingt et un que shadcn livre en recettes, neuf autres de Vercel et deux propres à nebula, tous des composants nebula : [la page sur le périmètre](/fr/nebula/scope#au-dela-du-registre-de-shadcn) les liste.

## Deux façons de s'en servir

```ts
// L'importer — le plus rapide pour essayer
import { Button, Card, CardHeader } from '@c9up/nebula'

// Ou en prendre la source — ce à quoi la bibliothèque sert vraiment
// $ ream nebula:add button card
import { Button } from '#pages/atoms/Button.js'
```

`ream nebula:add` copie la source du composant dans votre projet et vous la remet. Pas de version, pas de chemin de mise à jour, pas d'emballage contre lequel se battre quand une maquette demande une classe changée. [Posséder la source](/fr/nebula/owning-the-source) dit ce que ça coûte et comment `ream nebula:diff` garde le tout honnête.

## Par où commencer

- [Installation](/fr/nebula/installation) — `ream add`, le moteur CSS, ce que nebula fait sans aucune dépendance à l'exécution.
- [Posséder la source](/fr/nebula/owning-the-source) — `nebula:add`, `nebula:list`, `nebula:diff`.
- [Composition et réactivité](/fr/nebula/composition) — parties composées, thunks `Parts`, props `Reactive<T>`, pas d'`asChild`.
- [Langues et sens de lecture](/fr/nebula/languages) — chaque libellé intégré en prop, placement de droite à gauche.
- [Virtualisation](/fr/nebula/virtualization) — les longues listes qui ne construisent que ce qui est visible, avec le clavier et le rendu serveur qui vont avec.
- [Ce qui est plus étroit que shadcn](/fr/nebula/scope) — les réimplémentations, dites franchement, et les composants que le registre de shadcn n'a pas.

## Design atomique

shadcn est un répertoire `ui/` à plat. nebula trie les mêmes composants en couches, et la couche est une propriété du composant : `nebula:add button` sait que Button est un atome.

```
resources/pages/
├── lib/          cn, cva, icônes, identifiants, props réactives
├── primitives/   la couche sans habillage — focus, renvoi, placement, présence, virtualisation
├── atoms/        un élément, ne compose rien de nebula
├── molecules/    assemble des atomes, ou porte un état sur plusieurs éléments
├── organisms/    ouvre un portail, piège le focus, flotte, ou coordonne des molécules
└── templates/    squelettes de page
```

La règle est la composition, pas la complexité. Slider est un atome bien qu'interactif, parce que c'est une seule entrée. Card est une molécule bien que triviale, parce qu'elle assemble des parties.

## Composants

### Atomes (25)

[AccessibleIcon](/fr/nebula/components/accessible-icon) ·
[AspectRatio](/fr/nebula/components/aspect-ratio) ·
[Avatar](/fr/nebula/components/avatar) ·
[Badge](/fr/nebula/components/badge) ·
[Button](/fr/nebula/components/button) ·
[Checkbox](/fr/nebula/components/checkbox) ·
[Direction](/fr/nebula/components/direction) ·
[Image](/fr/nebula/components/image) ·
[Input](/fr/nebula/components/input) ·
[Kbd](/fr/nebula/components/kbd) ·
[Label](/fr/nebula/components/label) ·
[Marker](/fr/nebula/components/marker) ·
[NativeSelect](/fr/nebula/components/native-select) ·
[PasswordStrength](/fr/nebula/components/password-strength) ·
[Progress](/fr/nebula/components/progress) ·
[RefBadge](/fr/nebula/components/ref-badge) ·
[ScrollArea](/fr/nebula/components/scroll-area) ·
[Separator](/fr/nebula/components/separator) ·
[Skeleton](/fr/nebula/components/skeleton) ·
[Slider](/fr/nebula/components/slider) ·
[Spinner](/fr/nebula/components/spinner) ·
[Switch](/fr/nebula/components/switch) ·
[Textarea](/fr/nebula/components/textarea) ·
[Toggle](/fr/nebula/components/toggle) ·
[VisuallyHidden](/fr/nebula/components/visually-hidden)

### Molécules (37)

[Accordion](/fr/nebula/components/accordion) ·
[Alert](/fr/nebula/components/alert) ·
[Attachment](/fr/nebula/components/attachment) ·
[Bento](/fr/nebula/components/bento) ·
[Breadcrumb](/fr/nebula/components/breadcrumb) ·
[Bubble](/fr/nebula/components/bubble) ·
[ButtonGroup](/fr/nebula/components/button-group) ·
[Card](/fr/nebula/components/card) ·
[CodeBlock](/fr/nebula/components/code-block) ·
[CodeEditor](/fr/nebula/components/code-editor) ·
[Collapsible](/fr/nebula/components/collapsible) ·
[CommitGraphCell](/fr/nebula/components/commit-graph-cell) ·
[Empty](/fr/nebula/components/empty) ·
[Field](/fr/nebula/components/field) ·
[InputGroup](/fr/nebula/components/input-group) ·
[InputOTP](/fr/nebula/components/input-otp) ·
[Item](/fr/nebula/components/item) ·
[Markdown](/fr/nebula/components/markdown) ·
[Message](/fr/nebula/components/message) ·
[NumberField](/fr/nebula/components/number-field) ·
[Pagination](/fr/nebula/components/pagination) ·
[PasswordInput](/fr/nebula/components/password-input) ·
[Picture](/fr/nebula/components/picture) ·
[PieceMap](/fr/nebula/components/piece-map) ·
[QrCode](/fr/nebula/components/qr-code) ·
[RadioGroup](/fr/nebula/components/radio-group) ·
[Rating](/fr/nebula/components/rating) ·
[Resizable](/fr/nebula/components/resizable) ·
[Stepper](/fr/nebula/components/stepper) ·
[Table](/fr/nebula/components/table) ·
[Tabs](/fr/nebula/components/tabs) ·
[TimeField](/fr/nebula/components/time-field) ·
[Timeline](/fr/nebula/components/timeline) ·
[ToggleGroup](/fr/nebula/components/toggle-group) ·
[Toolbar](/fr/nebula/components/toolbar) ·
[Trace](/fr/nebula/components/trace) ·
[Typography](/fr/nebula/components/typography)

### Organismes (44)

[Agenda](/fr/nebula/components/agenda) ·
[AlertDialog](/fr/nebula/components/alert-dialog) ·
[Calendar](/fr/nebula/components/calendar) ·
[Carousel](/fr/nebula/components/carousel) ·
[Chart](/fr/nebula/components/chart) ·
[ColorPicker](/fr/nebula/components/color-picker) ·
[Combobox](/fr/nebula/components/combobox) ·
[Command](/fr/nebula/components/command) ·
[CommandDialog](/fr/nebula/components/command-dialog) ·
[CommitGraph](/fr/nebula/components/commit-graph) ·
[ContextMenu](/fr/nebula/components/context-menu) ·
[DataTable](/fr/nebula/components/data-table) ·
[DatePicker](/fr/nebula/components/date-picker) ·
[DateRangePicker](/fr/nebula/components/date-range-picker) ·
[DateTimePicker](/fr/nebula/components/date-time-picker) ·
[Dialog](/fr/nebula/components/dialog) ·
[DiffView](/fr/nebula/components/diff-view) ·
[Drawer](/fr/nebula/components/drawer) ·
[DropdownMenu](/fr/nebula/components/dropdown-menu) ·
[FileDropzone](/fr/nebula/components/file-dropzone) ·
[Form](/fr/nebula/components/form) ·
[HoverCard](/fr/nebula/components/hover-card) ·
[ImageView](/fr/nebula/components/image-view) ·
[Kanban](/fr/nebula/components/kanban) ·
[LogView](/fr/nebula/components/log-view) ·
[MapView](/fr/nebula/components/map-view) ·
[Menubar](/fr/nebula/components/menubar) ·
[MessageScroller](/fr/nebula/components/message-scroller) ·
[NavigationMenu](/fr/nebula/components/navigation-menu) ·
[PdfView](/fr/nebula/components/pdf-view) ·
[Popover](/fr/nebula/components/popover) ·
[Questionnaire](/fr/nebula/components/questionnaire) ·
[QuoteSelection](/fr/nebula/components/quote-selection) ·
[Select](/fr/nebula/components/select) ·
[Sheet](/fr/nebula/components/sheet) ·
[Sidebar](/fr/nebula/components/sidebar) ·
[Sonner](/fr/nebula/components/sonner) ·
[Sortable](/fr/nebula/components/sortable) ·
[TabBar](/fr/nebula/components/tab-bar) ·
[TagsInput](/fr/nebula/components/tags-input) ·
[Toast](/fr/nebula/components/toast) ·
[Tooltip](/fr/nebula/components/tooltip) ·
[Tree](/fr/nebula/components/tree) ·
[VirtualGrid](/fr/nebula/components/virtual-grid)

### Templates (3)

[AppShell](/fr/nebula/components/app-shell) ·
[AuthLayout](/fr/nebula/components/auth-layout) ·
[SettingsLayout](/fr/nebula/components/settings-layout)

### AI Elements (32)

Les motifs de conversation, de travail d'agent et d'appels d'outils : les AI Elements de shadcn, et neuf autres de Vercel (Artifact, Canvas, GeneratedImage, MessageActions, MessageBranch, Node, OpenInChat, Shimmer, WebPreview), devenus des composants nebula. MessageQueue et PromptInputCommands sont propres à nebula.

[Artifact](/fr/nebula/components/artifact) ·
[Canvas](/fr/nebula/components/canvas) ·
[ChainOfThought](/fr/nebula/components/chain-of-thought) ·
[Chat](/fr/nebula/components/chat) ·
[Checkpoint](/fr/nebula/components/checkpoint) ·
[Confirmation](/fr/nebula/components/confirmation) ·
[Context](/fr/nebula/components/context) ·
[Conversation](/fr/nebula/components/conversation) ·
[FileTree](/fr/nebula/components/file-tree) ·
[GeneratedImage](/fr/nebula/components/generated-image) ·
[InlineCitation](/fr/nebula/components/inline-citation) ·
[MessageActions](/fr/nebula/components/message-actions) ·
[MessageBranch](/fr/nebula/components/message-branch) ·
[MessageQueue](/fr/nebula/components/message-queue) ·
[ModelSelector](/fr/nebula/components/model-selector) ·
[Node](/fr/nebula/components/node) ·
[OpenInChat](/fr/nebula/components/open-in-chat) ·
[Plan](/fr/nebula/components/plan) ·
[PromptInput](/fr/nebula/components/prompt-input) ·
[PromptInputCommands](/fr/nebula/components/prompt-input-commands) ·
[Queue](/fr/nebula/components/queue) ·
[Reasoning](/fr/nebula/components/reasoning) ·
[Shimmer](/fr/nebula/components/shimmer) ·
[Sources](/fr/nebula/components/sources) ·
[StackTrace](/fr/nebula/components/stack-trace) ·
[Subagent](/fr/nebula/components/subagent) ·
[Suggestion](/fr/nebula/components/suggestion) ·
[Task](/fr/nebula/components/task) ·
[Terminal](/fr/nebula/components/terminal) ·
[TestResults](/fr/nebula/components/test-results) ·
[Tool](/fr/nebula/components/tool) ·
[WebPreview](/fr/nebula/components/web-preview)
