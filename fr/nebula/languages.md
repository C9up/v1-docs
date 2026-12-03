# Langues et sens de lecture

## Libellés dans votre langue

Presque tout texte qu'un composant écrit de lui-même peut être remplacé (deux exceptions suivent le tableau), et la plupart ne sont lus que par un lecteur d'écran : une croix de fermeture, une flèche de page, le nom d'un repère. Restés en anglais, ils font changer de langue un lecteur d'écran au milieu d'une page en français, pour les utilisateurs qui justement ne la voient pas. Chacun est une prop, dont la valeur par défaut est l'anglais du modèle :

| Composant | Props (valeur par défaut) |
|---|---|
| `DialogContent`, `SheetContent` | `closeLabel` (`"Close"`) |
| `DialogFooter` (`showCloseButton`) | `closeLabel` (`"Close"`), le mot visible |
| `Sidebar` | `label` (`"Sidebar"` pour le repère sur ordinateur, `"Navigation"` pour le titre de la feuille mobile), `closeLabel` (`"Close"`) |
| `SidebarTrigger`, `SidebarRail` | `label` (`"Toggle sidebar"`) |
| `Pagination` | `aria-label` (`"pagination"`) |
| `PaginationPrevious`, `PaginationNext` | `aria-label` (`"Go to previous page"`, `"Go to next page"`), et `children` pour le mot visible ; la flèche reste |
| `PaginationEllipsis` | `label` (`"More pages"`) |
| `Breadcrumb` | `aria-label` (`"breadcrumb"`) |
| `BreadcrumbEllipsis` | `label` (`"More"`) |
| `DataTable` | `selectAllLabel`, `selectRowLabel(row)`, `filterLabel`, `columnsLabel` (`"Columns"`), `emptyMessage` (`"No results."`), `paginationLabels` (`navigation`, `previous`, `previousPage`, `next`, `nextPage`, `morePages`) |
| `Calendar` | `labels: { previousMonth, nextMonth, monthDropdown, yearDropdown }` |
| `DatePicker`, `DateRangePicker` | `labels` (les quatre de `Calendar`, plus `dialog`), `placeholder` (`"Pick a date"`, `"Pick a date range"`) |
| `Carousel` | `label` (`"Carousel"`), `roleDescription` (`"carousel"`) |
| `CarouselItem` | `roleDescription` (`"slide"`), `label(position, count)` (`"3 of 7"`) |
| `CarouselPrevious`, `CarouselNext` | `label` (`"Previous slide"`, `"Next slide"`) |
| `Chart` | `roleDescription` (`"chart"`), `keyboardHint` (`"Arrow keys read each category."`) |
| `CodeBlockCopyButton` | `label` (`"Copy"`), `copiedLabel` (`"Copied"`) |
| `Combobox` | `emptyMessage` (`"No results found."`), avec `options` |
| `ComboboxInput` | `triggerLabel` (`"Open"`), `clearLabel` (`"Clear"`) |
| `ComboboxChip` | `removeLabel` (`"Remove"`) |
| `Command` | `label` (`"Command menu"`), le nom du champ de recherche |
| `CommandInput` | `placeholder` (`"Type a command or search…"`) |
| `CommandList` | `label` (`"Suggestions"`) |
| `CommandDialog` | `title` (`"Command Palette"`), `description` (`"Search for a command to run..."`), `label` (`"Command menu"`) |
| `SelectValue` | `placeholder` (`"Select…"`) |
| `InputOTP` | `slotLabel(position, length)` (`"Character 1 of 6"`) |
| `ResizableHandle` | `label` (`"Resize panes"`) |
| `PasswordInput` | `showLabel` (`"Show password"`), `hideLabel` (`"Hide password"`) |
| `PasswordStrength` | `labels` (les cinq niveaux, de `"Very weak"` à `"Very strong"`), `label` (`"Password strength"`) |
| `Questionnaire` | `progressLabel` (`"Questionnaire progress"`), `counterLabel(position, total)` (`"Question 1 of 8"`), `backLabel`, `nextLabel`, `skipLabel`, `submitLabel`, `requiredLabel` (`"This question needs an answer before you can continue."`) |
| `Attachment` (construit depuis un fichier) | `removeLabel(name)` (`"Remove report.pdf"`) |
| `SettingsLayout` | `navLabel` (`"Settings sections"`) |
| `Spinner` | `label` (`"Loading"`) |
| `Bubble` | `expandLabel` (`"Show more"`), `collapseLabel` (`"Show less"`) |
| `MessageScroller` (sans fournisseur) | `label` (`"Messages"`), `jumpLabel` (`"Scroll to end"`) |
| `MessageScrollerViewport` | `label` (`"Messages"`) |
| `MessageScrollerButton` | `label` (`"Scroll to end"`, ou `"Scroll to start"`) |
| `Toaster` ([Toast](/fr/nebula/components/toast)) | `label` (`"Notifications"`), `closeLabel` (`"Close toast"`) |
| `Sonner` ([Sonner](/fr/nebula/components/sonner)) | `containerAriaLabel` (`"Notifications"`), `customAriaLabel`, `toastOptions.closeButtonAriaLabel` (`"Close toast"`) |

Un contrôle sans libellé visible — `SelectTrigger`, `ComboboxInput`, `Checkbox`, `Switch` — prend un `label`, écrit comme son `aria-label`. Il n'a pas de valeur par défaut. `SelectTrigger` et `ComboboxInput` prennent aussi `labelledBy`, l'identifiant de l'élément qui les nomme. Un groupe de boutons à bascule — `ToggleGroup`, comme `ButtonGroup` et `Toolbar` — prend aussi un `label`, sans valeur par défaut.

Les tailles de fichier sont aussi en anglais (`"1.2 MB"`) : `formatSize` sur `Attachment` les écrit à votre façon, avec `formatBytes` et ses options `locale` et `units` — voir [Attachment](/fr/nebula/components/attachment#formatbytes).

Les noms des mois et des jours n'en ont pas besoin : `Calendar` les formate avec `Intl`, dans sa `locale`. Les libellés sont des props plutôt qu'un réglage donné une fois, parce qu'un serveur qui rend les pages de deux visiteurs dans deux langues n'a pas de réglage unique à donner.

## De droite à gauche

La direction est déjà sur la page : `<html dir="rtl">`, un attribut `dir` sur un panneau, une feuille de style qui pose `direction`. Le style calculé répond pour chacun d'eux, et nebula le lit partout où il doit savoir dans quel sens on avance. [DirectionProvider](/fr/nebula/components/direction) fixe la direction d'une partie de la page en écrivant ce même attribut `dir` sur une enveloppe sans boîte. Il ne garde pas de seconde réponse dans un contexte. `useDirection(element)` lit la direction d'un élément, ou celle du document sans argument.

Ce qui suit la direction :

- Les flèches gauche et droite de `Tabs`, `Toolbar`, `ToggleGroup` et d'un `Accordion` horizontal.
- Dans un `Combobox` à puces, la flèche qui passe du champ à la dernière puce.
- La fenêtre d'un `Select` dans sa position par défaut, `item-aligned`, qui aligne l'option choisie sur le déclencheur par la droite dans une page de droite à gauche.
- Les contrôles natifs, `RadioGroup` et `Slider`, que le navigateur reflète lui-même.

Pas encore : les flèches qui ouvrent et ferment les sous-menus, les flèches qui passent d'un menu à l'autre dans un `Menubar`, et les flèches de `Calendar`, `InputOTP`, `Carousel`, `ResizableHandle` et `Chart`. Elles lisent <kbd>ArrowLeft</kbd> et <kbd>ArrowRight</kbd> physiquement.

Le moteur de placement se reflète de la même façon. Les placements s'écrivent physiquement — `"right-start"` pour un sous-menu — parce que c'est ce qui se lit clairement à l'appel, et `resolvePosition` les retourne quand l'ancre calcule `direction: rtl`. `autoPosition` le relit sur l'ancre à chaque mise à jour, donc aucun composant ne passe de drapeau et un changement de langue en cours de session déplace les surfaces ouvertes avec lui.

Le miroir n'est pas symétrique, et c'est la part qu'il faut connaître : pour `left`/`right` c'est le *côté* qui permute et l'alignement ne bouge pas ; pour `top`/`bottom` le côté reste et c'est l'*alignement* qui permute. Refléter les deux moitiés de `bottom-start` le ramènerait à son point de départ.

Les chaînes de classes sont celles de radix-nova, et elles écrivent surtout des côtés physiques (`pl-*`, `pr-*`, `left-*`, `text-left`). Dans une page de droite à gauche, la marge intérieure et les icônes d'un élément restent du même côté. Les chevrons qui indiquent un sens — dans `Pagination`, `Breadcrumb`, `Carousel`, `Calendar`, et l'icône de `SidebarTrigger` — se retournent avec `rtl:rotate-180`. Là où un côté est un choix de mise en page — par quel bord un `Sheet` entre, quel côté un `Sidebar` occupe — il est physique exprès, parce que c'est ce que le code appelant veut dire.
