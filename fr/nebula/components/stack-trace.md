# StackTrace

Une erreur et ses frames, repliées sous une seule ligne rouge : « Échec : TypeError: … ». Une fois ouverte, elle montre les frames ; celles du framework sont atténuées pour que les vôtres ressortent. Le composant lit un texte `Error.stack` et l'analyse pour vous.

Il repose sur [Trace](/fr/nebula/components/trace). Un bouton ne peut pas se trouver dans la ligne qui ouvre les frames, qui est elle-même un bouton : `StackTraceHeader` est la rangée, `StackTraceError` la ligne, et `StackTraceActions` se place à côté.

Une pile montre les chemins de fichiers de votre serveur. Ne l'envoyez au navigateur qu'en développement.

```sh
ream nebula:add stack-trace
```

Organisme · `organisms/StackTrace.ts` · [Trace](/fr/nebula/components/trace), [Button](/fr/nebula/components/button)

## Utilisation

<Demo name="stack-trace" :min-height="480" />

```ts
import { html } from '@c9up/aurora'
import {
  FileCodeIcon,
  FolderCodeIcon,
  parseStackTrace,
  TerminalIcon,
  StackTrace,
  StackTraceContent,
  StackTraceError,
  StackTraceErrorMessage,
  StackTraceErrorType,
  StackTraceFrames,
  StackTraceHeader,
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@c9up/nebula'

const stack = `TypeError: Cannot read properties of undefined (reading 'email')
    at seedUsers (prisma/seed.ts:27:34)
    at main (prisma/seed.ts:51:9)
    at Module._compile (node:internal/modules/cjs/loader:1554:14)
    at Object.transformer (node_modules/tsx/dist/register.cjs:3:1104)
    at Module.load (node:internal/modules/cjs/loader:1289:32)
    at process.processTicksAndRejections (node:internal/process/task_queues:105:5)`

const frames = parseStackTrace(stack).frames
const appFrames = frames.filter((frame) => !frame.isInternal)
const internalCount = frames.length - appFrames.length

StackTrace({
  trace: stack,
  defaultOpen: true,
  children: () => html`
    ${StackTraceHeader({ children: StackTraceError({ icon: TerminalIcon(), prefix: 'Échec : ' }) })}
    ${StackTraceContent({
      children: html`
        <p class="font-mono text-xs text-destructive">${StackTraceErrorType({})}${StackTraceErrorMessage({})}</p>
        ${Trace({
          children: html`
            ${appFrames.map(
              (frame) => html`<a href="${`#${frame.filePath}:${frame.lineNumber}`}">${TraceLine({
                children: html`
                  ${TraceIcon({ children: FileCodeIcon() })}
                  ${TraceTitle({ children: `${frame.functionName} dans ${frame.filePath}:${frame.lineNumber}` })}
                `,
              })}</a>`,
            )}
            ${TraceCollapsible({
              children: () => html`
                ${TraceCollapsibleTrigger({
                  children: TraceLine({
                    children: html`
                      ${TraceIcon({ children: FolderCodeIcon() })}
                      ${TraceTitle({ children: `${internalCount} frames du framework` })}
                    `,
                  }),
                })}
                ${TraceCollapsibleContent({ children: StackTraceFrames({ showAppFrames: false }) })}
              `,
            })}
          `,
        })}
      `,
    })}
  `,
})
```

La démo la montre dans une conversation : l'agent a lancé deux commandes et la seconde a levé une erreur. Vos propres frames deviennent des liens qui ouvrent le fichier à la bonne ligne ; celles du framework se replient dans une ligne à part. `StackTrace` s'écrit dans `() =>` : ses parties lisent la pile analysée dans son contexte — voir [composition](/fr/nebula/composition).

## Exemples

### Les frames, avec un bouton de copie

`StackTraceFrames` liste toutes les frames, celles du framework atténuées. Avec `onFilePathClick`, chaque chemin de fichier devient un bouton qui l'appelle :

```ts
StackTrace({
  trace: error.stack ?? String(error),
  onFilePathClick: (path, line, column) => openInEditor(path, line, column),
  children: () => html`
    ${StackTraceHeader({
      children: html`
        ${StackTraceError({ prefix: 'Échec : ' })}
        ${StackTraceActions({ children: StackTraceCopyButton({ label: 'Copier la pile', copiedLabel: 'Copiée' }) })}
      `,
    })}
    ${StackTraceContent({ children: StackTraceFrames({ emptyLabel: 'Aucune frame' }) })}
  `,
})
```

### Depuis l'erreur d'un outil de l'AI SDK

Quand un outil lève une erreur, sa partie est `output-error`. Envoyez `error.stack` comme texte, en développement seulement, et passez-le à `trace`.

## API

### StackTrace

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `trace` | `Reactive<string>` | — | La pile, telle que l'écrit `Error.stack`. |
| `open` | `Reactive<boolean>` | — | État contrôlé. Exige `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelé à chaque bascule. |
| `defaultOpen` | `boolean` | `false` | État de départ, hors contrôle. |
| `onFilePathClick` | `(filePath: string, line?: number, column?: number) => void` | — | Fait de chaque chemin de fichier un bouton qui l'appelle. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la colonne. |
| `children` | `Parts` | — | L'en-tête et le contenu, construits dans `() =>`. |

### StackTraceHeader

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | un `StackTraceError` | La ligne, puis les actions. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la rangée. |

### StackTraceError

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `prefix` | `Slot` | `"Failed: "` | Avant l'erreur. |
| `icon` | `Slot` | un « ! » cerclé | Le pictogramme avant le titre. |
| `children` | `Slot` | le type et le message | Le titre après le préfixe. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du déclencheur. |

### StackTraceErrorType, StackTraceErrorMessage

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | tiré de la pile | `StackTraceErrorType` écrit « TypeError: », deux-points compris ; rien quand l'erreur ne nomme pas de type. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du span. |

### StackTraceActions

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les boutons à côté de la ligne. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du groupe. |

### StackTraceCopyButton

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `onCopy` | `() => void` | — | Appelé après une copie. |
| `onError` | `(error: Error) => void` | — | Appelé quand le presse-papiers refuse. |
| `timeout` | `number` | `2000` | Millisecondes pendant lesquelles la coche reste. |
| `label` | `string` | `"Copy stack trace"` | Le nom du bouton. |
| `copiedLabel` | `string` | `"Copied"` | Son nom, et ce qui est annoncé, après une copie. |
| `children` | `Slot` | icône copier / coche | Remplace l'icône. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du bouton. |

### StackTraceContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Ce que la ligne ouvre. |
| `class` | `Reactive<string>` | — | Sur la boîte intérieure. Donnez une classe `max-h-*` pour limiter sa hauteur. |

### StackTraceFrames

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `showInternalFrames` | `Reactive<boolean>` | `true` | Liste les frames de `node_modules` et de Node. |
| `showAppFrames` | `Reactive<boolean>` | `true` | Liste vos propres frames. |
| `emptyLabel` | `string` | `"No stack frames"` | Affiché quand aucune frame n'est listée. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la liste. |

`StackTraceExpandButton` n'affiche rien : toute la ligne ouvre les frames, et son chevron tourne déjà. Il existe pour que le code écrit pour les AI Elements de Vercel continue de fonctionner.

### parseStackTrace

`parseStackTrace(stack)` renvoie `{ errorType, errorMessage, error, frames, raw }`. Chaque frame a `raw`, `functionName`, `filePath`, `lineNumber`, `columnNumber` et `isInternal` (issue de `node_modules` ou des modules de Node).

## Accessibilité

La ligne est un `<button>` natif avec `aria-expanded` et `aria-controls`. Son titre dit ce qui a échoué, et le contenu répète l'erreur entière, car le titre est coupé à une ligne. Les actions sont hors de la ligne, dans un `group`. Le bouton de copie a un nom, et une région live polie annonce « Copied ». Un chemin de fichier en bouton est un vrai bouton, atteignable au clavier et nommé par le chemin.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Ouvre ou ferme les frames. |
