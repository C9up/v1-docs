# Languages and direction

## Labels in your language

Almost every text a component writes on its own can be replaced (two exceptions follow the table), and most are read only by a screen reader: a close cross, a page arrow, a landmark's name. Left in English, a screen reader switches language in the middle of a French page for exactly the users who cannot see it. Each one is a prop whose default is the English upstream writes:

| Component | Props (default) |
|---|---|
| `DialogContent`, `SheetContent` | `closeLabel` (`"Close"`) |
| `DialogFooter` (`showCloseButton`) | `closeLabel` (`"Close"`), the visible word |
| `Sidebar` | `label` (`"Sidebar"` for the desktop landmark, `"Navigation"` for the mobile sheet's title), `closeLabel` (`"Close"`) |
| `SidebarTrigger`, `SidebarRail` | `label` (`"Toggle sidebar"`) |
| `Pagination` | `aria-label` (`"pagination"`) |
| `PaginationPrevious`, `PaginationNext` | `aria-label` (`"Go to previous page"`, `"Go to next page"`), and `children` for the visible word; the arrow stays |
| `PaginationEllipsis` | `label` (`"More pages"`) |
| `Breadcrumb` | `aria-label` (`"breadcrumb"`) |
| `BreadcrumbEllipsis` | `label` (`"More"`) |
| `DataTable` | `selectAllLabel`, `selectRowLabel(row)`, `filterLabel`, `columnsLabel` (`"Columns"`), `emptyMessage` (`"No results."`), `paginationLabels` (`navigation`, `previous`, `previousPage`, `next`, `nextPage`, `morePages`) |
| `Calendar` | `labels: { previousMonth, nextMonth, monthDropdown, yearDropdown }` |
| `DatePicker`, `DateRangePicker` | `labels` (the four of `Calendar`, plus `dialog`), `placeholder` (`"Pick a date"`, `"Pick a date range"`) |
| `Carousel` | `label` (`"Carousel"`), `roleDescription` (`"carousel"`) |
| `CarouselItem` | `roleDescription` (`"slide"`), `label(position, count)` (`"3 of 7"`) |
| `CarouselPrevious`, `CarouselNext` | `label` (`"Previous slide"`, `"Next slide"`) |
| `Chart` | `roleDescription` (`"chart"`), `keyboardHint` (`"Arrow keys read each category."`) |
| `CodeBlockCopyButton` | `label` (`"Copy"`), `copiedLabel` (`"Copied"`) |
| `Combobox` | `emptyMessage` (`"No results found."`), with `options` |
| `ComboboxInput` | `triggerLabel` (`"Open"`), `clearLabel` (`"Clear"`) |
| `ComboboxChip` | `removeLabel` (`"Remove"`) |
| `Command` | `label` (`"Command menu"`), the search field's name |
| `CommandInput` | `placeholder` (`"Type a command or search…"`) |
| `CommandList` | `label` (`"Suggestions"`) |
| `CommandDialog` | `title` (`"Command Palette"`), `description` (`"Search for a command to run..."`), `label` (`"Command menu"`) |
| `SelectValue` | `placeholder` (`"Select…"`) |
| `InputOTP` | `slotLabel(position, length)` (`"Character 1 of 6"`) |
| `ResizableHandle` | `label` (`"Resize panes"`) |
| `PasswordInput` | `showLabel` (`"Show password"`), `hideLabel` (`"Hide password"`) |
| `PasswordStrength` | `labels` (the five levels, `"Very weak"` to `"Very strong"`), `label` (`"Password strength"`) |
| `Questionnaire` | `progressLabel` (`"Questionnaire progress"`), `counterLabel(position, total)` (`"Question 1 of 8"`), `backLabel`, `nextLabel`, `skipLabel`, `submitLabel`, `requiredLabel` (`"This question needs an answer before you can continue."`) |
| `Attachment` (built from a file) | `removeLabel(name)` (`"Remove report.pdf"`) |
| `SettingsLayout` | `navLabel` (`"Settings sections"`) |
| `Spinner` | `label` (`"Loading"`) |
| `Bubble` | `expandLabel` (`"Show more"`), `collapseLabel` (`"Show less"`) |
| `MessageScroller` (without a provider) | `label` (`"Messages"`), `jumpLabel` (`"Scroll to end"`) |
| `MessageScrollerViewport` | `label` (`"Messages"`) |
| `MessageScrollerButton` | `label` (`"Scroll to end"`, or `"Scroll to start"`) |
| `Toaster` ([Toast](/en/nebula/components/toast)) | `label` (`"Notifications"`), `closeLabel` (`"Close toast"`) |
| `Sonner` ([Sonner](/en/nebula/components/sonner)) | `containerAriaLabel` (`"Notifications"`), `customAriaLabel`, `toastOptions.closeButtonAriaLabel` (`"Close toast"`) |

A control with no visible label — `SelectTrigger`, `ComboboxInput`, `Checkbox`, `Switch` — takes a `label`, written as its `aria-label`. It has no default. `SelectTrigger` and `ComboboxInput` also take `labelledBy`, the id of the element that names them. A group of toggles — `ToggleGroup`, like `ButtonGroup` and `Toolbar` — takes a `label` too, with no default.

File sizes are English too (`"1.2 MB"`): `formatSize` on `Attachment` writes them your way, with `formatBytes` and its `locale` and `units` options — see [Attachment](/en/nebula/components/attachment#formatbytes).

Month and weekday names need none of this: `Calendar` formats them with `Intl` in its `locale`. Labels are props rather than a setting given once, because a server rendering pages for two visitors in two languages has no single setting to give.

## Right to left

The direction is already on the page: `<html dir="rtl">`, a `dir` attribute on one panel, a stylesheet that sets `direction`. The computed style answers for all of them, and nebula reads it wherever it needs to know which way is forward. [DirectionProvider](/en/nebula/components/direction) sets the direction for part of a page by writing that same `dir` attribute on a wrapper with no box. It holds no second answer in a context. `useDirection(element)` reads the direction of an element, or of the document when given none.

What follows the direction:

- The left and right arrows of `Tabs`, `Toolbar`, `ToggleGroup` and a horizontal `Accordion`.
- In a `Combobox` with chips, the arrow that moves from the input to the last chip.
- The `Select` popup in its default `item-aligned` position, which lines the chosen option up over the trigger from the right in a right-to-left page.
- The native controls, `RadioGroup` and `Slider`, which the browser mirrors itself.

Not yet: the arrows that open and close submenus, the arrows that move between the menus of a `Menubar`, and the arrows of `Calendar`, `InputOTP`, `Carousel`, `ResizableHandle` and `Chart`. They read <kbd>ArrowLeft</kbd> and <kbd>ArrowRight</kbd> physically.

The placement engine mirrors itself the same way. Placements are written physically — `"right-start"` for a submenu — because that is what reads clearly at the call site, and `resolvePosition` flips them when the anchor computes to `direction: rtl`. `autoPosition` reads that off the anchor on every update, so no component passes a flag and a language switcher flipped mid-session moves open surfaces with it.

The mirror is not symmetric, which is the part worth knowing: for `left`/`right` the *side* swaps and the alignment is untouched; for `top`/`bottom` the side stays and the *alignment* swaps. Mirroring both halves of `bottom-start` would land it back where it started.

The class strings are radix-nova's, and they mostly write physical sides (`pl-*`, `pr-*`, `left-*`, `text-left`). In a right-to-left page, the padding and the icons inside an item stay on the same side. The chevrons that point a way — in `Pagination`, `Breadcrumb`, `Carousel`, `Calendar`, and the `SidebarTrigger` icon — turn round with `rtl:rotate-180`. Where a side is a layout choice — which edge a `Sheet` enters from, which side a `Sidebar` occupies — it is physical on purpose, because that is what the caller means.
