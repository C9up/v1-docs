# DiffView

Les modifications d'un fichier ou d'un commit, en une colonne ou côte à côte. shadcn n'a pas d'équivalent : c'est un composant propre à nebula.

`DiffView` prend ce qu'affichent `git diff` ou `git show`, pour un fichier ou plusieurs, ou bien deux textes, qu'il compare lui-même ligne à ligne (algorithme de Myers, dans `lib/diff.ts`, sans dépendance). Chaque fichier a un en-tête qui le replie. Dans une comparaison de deux textes, une suite de lignes inchangées est repliée en une ligne qui la déplie. Les mots modifiés à l'intérieur d'une ligne sont marqués. La vue est une [liste virtuelle](/fr/nebula/virtualization) : la démo ci-dessous contient un fichier de 50 000 lignes et construit une quarantaine de lignes.

```sh
ream nebula:add diff-view
```

Organisme · `organisms/DiffView.ts` · `lib/diff.ts`, `primitives/virtualList.ts`

## Utilisation

<Demo name="diff-view" :min-height="480" />

```ts
import { html, signal } from '@c9up/aurora'
import { DiffView, type DiffLayout } from '@c9up/nebula'

const patch = await fetch('/api/commits/8b9d4e1/diff').then((r) => r.text())
const layout = signal<DiffLayout>('unified')

html`${DiffView({ diff: patch, layout, label: 'Modifications du commit' })}`
```

## Trois façons de lui donner des modifications

- `diff` : un diff au format unifié, tel que l'affichent `git diff`, `git show` ou `diff -u`. Plusieurs fichiers, les renommages, les fichiers nouveaux, supprimés et binaires sont lus. Le texte avant le premier `diff --git` (l'en-tête du commit) est ignoré.
- `before` et `after` : deux textes, comparés dans la page. `path` nomme le fichier, `oldPath` son ancien nom. Les lignes inchangées à plus de `context` lignes (3) d'une modification sont repliées.
- `files` : des fichiers déjà lus, par `parseUnifiedDiff`, `diffTexts` ou votre propre code. La démo mélange les deux : un patch, et un fichier de 50 000 lignes comparé avec `diffTexts`.

Comparer deux textes coûte peu quand ils sont proches. Quand ils n'ont presque rien en commun, Myers serait lent : au-delà de 2 000 modifications (`maxEdits` de `diffTexts`), le milieu est montré supprimé puis ajouté, ce qui reste juste mais plus long.

Un diff unifié ne contient que les lignes autour de chaque modification : ses hunks sont montrés tels quels, chacun après son en-tête `@@`, sans rien à déplier.

## Une colonne ou côte à côte

`layout` vaut `"unified"` par défaut : une seule colonne, les lignes supprimées puis les lignes ajoutées. `"split"` place l'ancienne version à gauche et la nouvelle à droite. Une ligne supprimée et la ligne ajoutée à sa place partagent une même ligne de la vue, si bien que les deux colonnes ne peuvent pas se décaler. Une longue ligne élargit toutes les lignes au lieu de passer à la ligne, et la vue défile horizontalement d'un bloc.

## Colorer le code

nebula n'a pas de coloration syntaxique. `highlight(text, line, file)` confie chaque ligne à la vôtre et rend ce qu'affiche la cellule. Quand elle est donnée, les mots modifiés ne sont pas marqués : la ligne appartient au colorateur.

```ts
DiffView({
  diff: patch,
  highlight: (text, line, file) => html`${unsafeHTML(monColorateur(text, langageDe(file.newPath)))}`,
})
```

## Ce qu'il ne fait pas

Pas de commentaire sur une ligne, pas de sélection de lignes, pas d'indexation d'un hunk. Les lignes ont une seule hauteur, `rowHeight` : une longue ligne défile, elle ne passe pas à la ligne. Un diff très long n'est pas chargé par morceaux : le texte entier est donné d'un coup.

## API

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `diff` | `Reactive<string>` | — | Un diff au format unifié. |
| `before` | `Reactive<string>` | — | L'ancien texte, comparé avec `after`. |
| `after` | `Reactive<string>` | — | Le nouveau texte. |
| `path` | `string` | — | Le chemin du fichier, pour l'en-tête d'une comparaison de deux textes. |
| `oldPath` | `string` | `path` | Son ancien chemin, s'il a été renommé. |
| `files` | `Reactive<readonly DiffFile[]>` | — | Des fichiers déjà lus. |
| `layout` | `Reactive<"unified" \| "split">` | `"unified"` | Une colonne, ou les deux versions côte à côte. |
| `context` | `number` | `3` | Les lignes inchangées gardées autour d'une modification, dans une comparaison de deux textes. |
| `highlight` | `(text: string, line: DiffLine, file: DiffFile) => Child` | — | Le code d'une ligne, coloré par votre colorateur. |
| `rowHeight` | `number` | `20` | Hauteur d'une ligne, en pixels. L'en-tête d'un fichier est deux fois plus haut. |
| `initialViewport` | `number` | `360` | La hauteur supposée avant sa mesure : elle fixe les lignes rendues par le serveur. |
| `label` | `string` | `"Changes"` | Le nom accessible du tableau. |
| `labels` | `DiffViewLabels` | anglais | Ce qu'entend un lecteur d'écran : `added`, `removed`, `unchanged(count)`, `summary(additions, deletions)`, `status`, `columns`. |
| `emptyMessage` | `Child` | `"No changes."` | Affiché quand il n'y a aucun fichier. |
| `class` | `string` | — | Sur la racine. Sa hauteur est celle de la vue : `h-96` par défaut. |

`lib/diff.ts` est exporté aussi : `diffSequences` (Myers sur deux tableaux quelconques), `diffTexts`, `diffWords`, `parseUnifiedDiff`, et `diffRows`, qui liste les lignes qu'affiche une vue.

## Accessibilité

Les lignes forment un `table` ARIA de quatre colonnes, nommé par `label` : numéro dans l'ancienne version, numéro dans la nouvelle, changement, code (côte à côte : ancien numéro, avant, nouveau numéro, après). Une ligne d'en-têtes, invisible à l'écran, les nomme. Le tableau porte `aria-rowcount` et chaque ligne son `aria-rowindex` : un lecteur d'écran annonce « ligne 12 000 sur 55 003 » alors qu'une quarantaine de lignes existent.

Un changement n'est jamais dit par la seule couleur. Chaque ligne porte son `+` ou son `-`, caché aux lecteurs d'écran, qui entendent « added » ou « removed » à la place (à traduire par `labels`). L'en-tête d'un fichier dit ses modifications en mots : « 2 additions, 1 deletion ». Replier un fichier se fait par un bouton avec `aria-expanded` ; une suite de lignes repliée est un bouton qui dit combien il en cache. Le tableau prend le focus (`tabindex="0"`), si bien que les flèches le font défiler.

## Rendu serveur

Le serveur rend la première fenêtre, dimensionnée par `initialViewport`, sans attribut `style` : une Content-Security-Policy sans `'unsafe-inline'` l'accepte. Tant que le script ne s'est pas exécuté, les lignes sont dans le flux l'une sous l'autre : la page montre les premières lignes du diff en texte simple.
