# Ce qui est plus étroit que shadcn

nebula suit le style **radix-nova** de shadcn. Chaque composant du registre de ce style a une contrepartie ici, de même que le Toast de la variante Base UI de shadcn. La plupart sont fidèles jusqu'aux chaînes de classes, aux variantes, aux parties et aux attributs ARIA.

Les composants que shadcn construit en enveloppant une bibliothèque tierce sont des réimplémentations, et certains sont plus étroits. Ce tableau les liste :

| Composant | shadcn | nebula |
|---|---|---|
| [Chart](/fr/nebula/components/chart) | Recharts, en entier, avec `ChartContainer`, `ChartTooltip`, `ChartLegend` et leurs contenus | un seul `Chart` qui prend `data` et `series` : courbe, aire et barres sur un axe catégoriel |
| [DataTable](/fr/nebula/components/data-table) | TanStack Table (groupes de colonnes, épinglage, filtres à facettes, côté serveur) | tri, filtre, pagination, sélection et colonnes masquables, en mémoire ; sans `pageSize`, seules les lignes visibles sont construites |
| [Carousel](/fr/nebula/components/carousel) | embla, par `opts` (`loop`…) et `plugins` (le défilement auto est le plugin `embla-carousel-autoplay`), plus les `setApi` et `useCarousel` propres à shadcn | scroll-snap ; plusieurs diapositives visibles avec les classes `basis-*`, les flèches avancent d'une diapositive ; ni boucle, ni défilement auto, ni `useCarousel` |
| [Command](/fr/nebula/components/command) | cmdk, qui note les éléments par une correspondance approximative et remonte les meilleurs | une recherche de sous-chaîne dans le texte et les mots-clés ; les éléments gardent leur ordre ; `filter` remplace la recherche |
| [Combobox](/fr/nebula/components/combobox) | le Combobox de Base UI | une valeur ou plusieurs (puces), des groupes, un bouton pour effacer, le champ dans la ligne ou dans la fenêtre ; ni `ComboboxCollection`, ni `useComboboxAnchor`, ni saisie rapide sur un déclencheur fermé |
| [Calendar](/fr/nebula/components/calendar) | react-day-picker, tous les modes de sélection, plusieurs mois côte à côte, `CalendarDayButton` | un mois, une date ou un intervalle, des listes déroulantes de mois et d'année ; un nouveau clic sur le jour choisi le garde |
| [Drawer](/fr/nebula/components/drawer) | vaul, en entier (points d'arrêt, tiroirs imbriqués) | les quatre bords, le glissement, les durées et les seuils de vaul ; ni points d'arrêt, ni tiroirs imbriqués |
| [Sonner](/fr/nebula/components/sonner) | sonner, en entier | l'API `toast` et les props du Toaster de sonner, six positions, la pile qui se déploie au survol, les couleurs riches, `Alt+T` ; pas de balayage pour fermer, pas de `getHistory`, et `toast.promise` renvoie `{ id, unwrap }` |
| [Toast](/fr/nebula/components/toast) | le Toast de Base UI, en entier (toasts ancrés compris) | le manager et ses quatre méthodes, la pile qui se déploie au survol, `limit`, les minuteries suspendues au survol, au focus et quand la fenêtre perd le focus, le balayage pour fermer, <kbd>F6</kbd>, la priorité ; pas de toasts ancrés (`positionerProps`), et `data` est `unknown` |
| [Resizable](/fr/nebula/components/resizable) | react-resizable-panels : autant de volets que voulu, imbrication, dispositions persistées, repli à zéro | deux volets, une poignée |
| [ScrollArea](/fr/nebula/components/scroll-area) | barres redessinées par Radix, `ScrollBar` | barres natives, stylées ; pas de partie `ScrollBar` |
| [Questionnaire](/fr/nebula/components/questionnaire) | quinze parties sur le questionnaire de `@shadcn/react` | un composant qui prend un tableau `questions` : étapes linéaires ; choix unique, choix multiple et texte libre ; questions obligatoires et questions qu'on peut passer |

Deux autres composants prennent des props là où shadcn a des parties :

- [NativeSelect](/fr/nebula/components/native-select) prend un tableau `options`, avec un `group` par option, là où shadcn a `NativeSelectOption` et `NativeSelectOptGroup`.
- [Marker](/fr/nebula/components/marker) prend `icon` et `label` là où shadcn a `MarkerIcon` et `MarkerContent`.

Une entrée de shadcn n'a volontairement pas de composant. Le registre radix-nova garde une entrée `form` sans fichier : shadcn l'a fondue dans `Field`. nebula livre les deux. `Form` branche le contrôleur de formulaires d'Aurora.

## Le Sidebar

[Sidebar](/fr/nebula/components/sidebar) a toutes les parties de shadcn, `SidebarProvider` et `useSidebar` compris. Quelques points diffèrent :

- l'état ouvert est gardé dans un cookie nommé `nebula:sidebar`, pendant un an ;
- `collapsible` vaut `"icon"` par défaut ;
- la colonne est un `<nav>`, le repère de navigation, là où shadcn a un `<div>` ;
- la feuille mobile garde son bouton de fermeture.

## Au-delà du registre de shadcn

Ces trente-quatre composants ne sont pas des composants du registre de shadcn :

- Des primitives Radix que shadcn n'enveloppe pas : [AccessibleIcon](/fr/nebula/components/accessible-icon), [VisuallyHidden](/fr/nebula/components/visually-hidden) et [Toolbar](/fr/nebula/components/toolbar).
- Des composants que shadcn construit dans ses exemples ou exporte depuis un autre fichier : [CommandDialog](/fr/nebula/components/command-dialog) (exporté par le `command` de shadcn), [DataTable](/fr/nebula/components/data-table), [DatePicker](/fr/nebula/components/date-picker), [DateRangePicker](/fr/nebula/components/date-range-picker) et [Typography](/fr/nebula/components/typography).
- Ceux de nebula : [Agenda](/fr/nebula/components/agenda), [Image](/fr/nebula/components/image), [Picture](/fr/nebula/components/picture), [PieceMap](/fr/nebula/components/piece-map), [PasswordInput](/fr/nebula/components/password-input), [PasswordStrength](/fr/nebula/components/password-strength), [Markdown](/fr/nebula/components/markdown), [Bento](/fr/nebula/components/bento), une grille de tuiles fondée sur la BentoGrid de Magic UI, et [CommitGraph](/fr/nebula/components/commit-graph), un historique de commits dessiné en graphe, avec ses parties [CommitGraphCell](/fr/nebula/components/commit-graph-cell) et [RefBadge](/fr/nebula/components/ref-badge) ; [Tree](/fr/nebula/components/tree), un arbre de données virtualisé dont les enfants peuvent se charger, [DiffView](/fr/nebula/components/diff-view), la différence entre deux textes, [LogView](/fr/nebula/components/log-view), un journal qui suit sa fin, [VirtualGrid](/fr/nebula/components/virtual-grid), une galerie de n'importe quelle longueur dont les colonnes suivent la largeur, et les champs de formulaire [NumberField](/fr/nebula/components/number-field), [TimeField](/fr/nebula/components/time-field), [DateTimePicker](/fr/nebula/components/date-time-picker), [TagsInput](/fr/nebula/components/tags-input), [FileDropzone](/fr/nebula/components/file-dropzone), [ColorPicker](/fr/nebula/components/color-picker), [Rating](/fr/nebula/components/rating) et [Stepper](/fr/nebula/components/stepper).
- Les [AI Elements](/fr/nebula/#ai-elements-21) de shadcn sont des recettes dans sa doc : chaque page assemble des composants existants, que le lecteur recopie. nebula en fait des composants, vingt et un (vingt organismes et le template Chat), avec les noms de parties et les props des AI Elements de Vercel, d'où ils viennent. Neuf autres viennent directement des AI Elements de Vercel, que shadcn ne reprend pas : [Artifact](/fr/nebula/components/artifact), [Canvas](/fr/nebula/components/canvas) et [Node](/fr/nebula/components/node), [GeneratedImage](/fr/nebula/components/generated-image), [MessageActions](/fr/nebula/components/message-actions), [MessageBranch](/fr/nebula/components/message-branch), [OpenInChat](/fr/nebula/components/open-in-chat), [Shimmer](/fr/nebula/components/shimmer) et [WebPreview](/fr/nebula/components/web-preview).
- Les templates de page : [AppShell](/fr/nebula/components/app-shell), [AuthLayout](/fr/nebula/components/auth-layout) et [SettingsLayout](/fr/nebula/components/settings-layout).
