# LogView

Le journal d'un build ou d'un serveur, de n'importe quelle longueur, avec ses couleurs de terminal, un filtre, et la fin suivie à mesure que les lignes arrivent. shadcn n'a pas d'équivalent : c'est un composant propre à nebula.

`LogView` prend des lignes en texte, codes ANSI compris, ou des entrées avec un niveau et une heure. Il lit leurs couleurs, les numérote, et suit la fin tant que vous y êtes. La vue est une [liste virtuelle](/fr/nebula/virtualization) : la démo ci-dessous commence avec 200 000 lignes, en gagne une toutes les 400 ms, et en construit une quarantaine.

```sh
ream nebula:add log-view
```

Organisme · `organisms/LogView.ts` · `lib/ansi.ts`, `lib/ansiPalette.ts`, `primitives/virtualList.ts`

## Utilisation

<Demo name="log-view" :min-height="480" />

```ts
import { html, signal } from '@c9up/aurora'
import { LogView, type LogLine } from '@c9up/nebula'

const lines = signal<readonly LogLine[]>([])
const source = new EventSource('/api/builds/412/log')
source.onmessage = (event) => lines([...lines(), event.data])

html`${LogView({ lines, label: 'Journal du build' })}`
```

## Les lignes

Une ligne est une chaîne ou une `LogEntry` : `{ text, level?, time? }`. `level` vaut `"error"`, `"warn"`, `"info"` ou `"debug"`. `time` est une `Date`, affichée par `formatTime` (`HH:MM:SS.mmm` en UTC par défaut, pour que le serveur et chaque navigateur affichent la même chose), ou un texte affiché tel quel. Pour des lignes en texte, `levelOf(text)` trouve le niveau ; `guessLogLevel` en est un, qui lit `error`, `warn`, `info`, `debug` et leurs variantes habituelles dans les 120 premiers caractères de la ligne.

Donnez un nouveau tableau quand des lignes arrivent. Quand il commence par l'ancien, seules les lignes ajoutées à la fin sont lues : codes retirés, niveau trouvé, filtre essayé. Un journal qui grandit d'une ligne coûte une ligne, pas tout le journal. Un tableau différent est relu depuis le début.

## Les couleurs

Les codes ANSI deviennent des classes, jamais un attribut `style` : une page sous une Content-Security-Policy sans `'unsafe-inline'` les affiche. Les 16 couleurs de base suivent le thème, plus claires en mode sombre. Les 256 couleurs de `38;5;n` sont la palette de xterm, et une couleur RGB (`38;2;r;g;b`) prend la plus proche d'entre elles. Le gras, l'atténué, l'italique, le souligné, le barré et l'inversion sont lus. Toute autre séquence (déplacement du curseur, effacement d'une ligne, titre, lien) est retirée, et un retour chariot ne garde que ce qui le suit, comme une barre de progression dans un terminal.

Le texte de la page ne contient aucun code d'échappement : une copie donne ce que voit le lecteur. Les numéros de ligne sont en `select-none`, si bien qu'une sélection sur plusieurs lignes ne copie que leur texte. `parseAnsi`, `stripAnsi` et `ansiClass` sont exportés, pour une ligne affichée ailleurs.

## Suivre la fin

Avec `follow` (par défaut), la vue s'ouvre à la fin et y reste à mesure que les lignes arrivent. Remontez et elle garde sa place : les nouvelles lignes ne déplacent plus ce que vous lisez, et un bouton « Jump to the end » apparaît. Le bouton, ou un défilement jusqu'en bas, reprend le suivi. Le serveur rend les dernières lignes, celles que le lecteur voit d'abord.

## Filtre et niveaux

La barre d'outils a un champ qui garde les lignes contenant son texte, sans tenir compte de la casse, et, quand les lignes ont un niveau, un bouton par niveau. Une ligne sans niveau est toujours affichée. Un compteur dit combien de lignes restent. `filter` et `levels` peuvent être contrôlés, avec `onFilterChange` et `onLevelsChange` ; `toolbar: false` cache la barre, pour un filtre à vous.

Les numéros restent ceux du journal : une vue filtrée montre les lignes 12, 48, 301.

## Lien vers une ligne

Chaque numéro est un lien, `#L120`. Ouvrir la page à cette adresse, ou suivre le lien, amène la ligne au milieu de la vue et la marque. Si le filtre la cache, il est vidé. `anchor` change le préfixe (deux vues sur une page en demandent deux), et `anchor: false` donne des numéros sans lien.

## Ce qu'il ne fait pas

Une ligne est une rangée de `rowHeight` : une longue ligne défile sur le côté, elle ne passe pas à la ligne. Pas de recherche avec occurrence suivante et précédente, pas de repli d'un groupe de lignes. Les lignes sont toutes en mémoire : un journal de millions de lignes à charger par pages depuis un serveur n'est pas couvert.

## API

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `lines` | `Reactive<readonly LogLine[]>` | — | Les lignes : des chaînes avec leurs codes ANSI, ou des objets `LogEntry`. |
| `levelOf` | `(text: string) => LogLevel \| undefined` | — | Le niveau d'une ligne donnée en texte. `guessLogLevel` en est un. |
| `filter` | `Reactive<string \| undefined>` | — | Le texte du filtre. Contrôlé. |
| `defaultFilter` | `string` | `""` | Le premier texte du filtre. |
| `onFilterChange` | `(filter: string) => void` | — | Appelé quand le filtre change. |
| `levels` | `Reactive<ReadonlySet<LogLevel> \| undefined>` | — | Les niveaux affichés. Contrôlé. |
| `defaultLevels` | `ReadonlySet<LogLevel>` | les quatre | Les niveaux affichés au départ. |
| `onLevelsChange` | `(levels: ReadonlySet<LogLevel>) => void` | — | Appelé quand un niveau est basculé. |
| `toolbar` | `boolean` | `true` | Le champ du filtre et les boutons des niveaux. |
| `follow` | `boolean` | `true` | S'ouvrir à la fin et la suivre. |
| `lineNumbers` | `boolean` | `true` | Numéroter les lignes. |
| `anchor` | `string \| false` | `"L"` | Le préfixe de l'adresse d'une ligne, ou `false` pour des numéros sans lien. |
| `formatTime` | `(time: Date \| string) => string` | `formatLogTime` | Une heure, telle qu'affichée. |
| `announce` | `boolean` | `true` | Annoncer les nouvelles lignes à un lecteur d'écran. |
| `rowHeight` | `number` | `20` | Hauteur d'une ligne, en pixels. |
| `initialViewport` | `number` | `360` | La hauteur supposée avant sa mesure : elle fixe les lignes rendues par le serveur. |
| `label` | `string` | `"Log"` | Le nom accessible de la zone qui défile. |
| `labels` | `LogViewLabels` | anglais | `filter`, `levels`, `tags`, `jumpToEnd`, `newLines(count)`, `lineCount(shown, total)`, `line(number)`, `noMatch`. |
| `emptyMessage` | `Child` | `"Nothing logged yet."` | Affiché quand il n'y a aucune ligne. |
| `class` | `string` | — | Sur la racine. Sa hauteur est celle de la vue : `h-96` par défaut. |

## Accessibilité

Les lignes sont dans une zone nommée par `label`, qui prend le focus (`tabindex="0"`) pour que les flèches et Page suivante la fassent défiler. Cette zone n'est pas live : la faire défiler la ferait lire ligne à ligne. Les nouvelles lignes sont annoncées dans une région `role="log"` à part, polie, au plus une fois par seconde : une seule nouvelle ligne est lue, une rafale est comptée (« 12 new lines », à traduire avec `labels.newLines`). `announce: false` coupe l'annonce, pour un journal qu'un lecteur suit autrement.

Un niveau n'est jamais dit par la seule couleur : chaque ligne porte son étiquette en lettres (`ERR`, `WRN`, `INF`, `DBG`, à traduire avec `labels.tags`), et les boutons nomment les niveaux. Les cellules d'une ligne sont séparées par de vraies espaces : un lecteur d'écran lit « 120 08:30:01.250 ERR request failed », pas les mots collés. Chaque numéro est un lien nommé « Line 120 » (`labels.line`).

## Rendu serveur

Le serveur rend la fenêtre visible, dimensionnée par `initialViewport` : les dernières lignes quand la vue suit la fin, les premières sinon. Il n'envoie aucun attribut `style` : une Content-Security-Policy sans `'unsafe-inline'` l'accepte, et les couleurs sont des classes. Tant que le script ne s'est pas exécuté, les lignes sont dans le flux l'une sous l'autre.
