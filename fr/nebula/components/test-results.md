# TestResults

Une exécution de tests, repliée en suites et en tests : « Exécuté : 5 tests, 1 échec ». Une fois ouverte, chaque suite est une ligne qui se déplie sur ses tests, et un test en échec se déplie sur son erreur. L'exécution, une suite et un test s'ouvrent d'eux-mêmes là où quelque chose a échoué, et leurs lignes passent en rouge.

Le composant repose sur [Trace](/fr/nebula/components/trace) et [CodeBlock](/fr/nebula/components/code-block).

```sh
ream nebula:add test-results
```

Organisme · `organisms/TestResults.ts` · [Trace](/fr/nebula/components/trace), [CodeBlock](/fr/nebula/components/code-block)

## Utilisation

<Demo name="test-results" :min-height="480" />

```ts
import { html } from '@c9up/aurora'
import {
  Test,
  TestError,
  TestErrorMessage,
  TestErrorStack,
  TestResults,
  TestResultsContent,
  TestResultsHeader,
  TestResultsSummary,
  TestSuite,
  TestSuiteContent,
  TestSuiteName,
} from '@c9up/nebula'

type Status = 'passed' | 'failed'
const suites: { name: string; tests: { name: string; status: Status; message?: string; stack?: string }[] }[] = [
  {
    name: 'cart.test.ts',
    tests: [
      { name: 'ajoute un article', status: 'passed' },
      { name: 'retire un article', status: 'passed' },
      { name: 'applique un code promo', status: 'passed' },
    ],
  },
  {
    name: 'payment.test.ts',
    tests: [
      { name: 'débite la carte enregistrée', status: 'passed' },
      {
        name: 'réessaie une carte refusée',
        status: 'failed',
        message: 'Expected 2 charge attempts, received 1',
        stack: '  at Object.<anonymous> (src/payment.test.ts:58:22)',
      },
    ],
  },
]
const counts = (total: number, failed: number): string =>
  failed > 0 ? `${total} tests, ${failed} échec${failed > 1 ? 's' : ''}` : `${total} tests`
const all = suites.flatMap((suite) => suite.tests)
const failed = all.filter((test) => test.status === 'failed').length

TestResults({
  summary: { passed: all.length - failed, failed, skipped: 0, total: all.length },
  children: () => html`
    ${TestResultsHeader({ children: TestResultsSummary({ children: `Exécuté : ${counts(all.length, failed)}` }) })}
    ${TestResultsContent({
      children: suites.map((suite) => {
        const suiteFailed = suite.tests.filter((test) => test.status === 'failed').length
        return TestSuite({
          name: suite.name,
          status: suiteFailed > 0 ? 'failed' : 'passed',
          children: () => html`
            ${TestSuiteName({ children: `${suite.name}, ${counts(suite.tests.length, suiteFailed)}` })}
            ${TestSuiteContent({
              children: suite.tests.map((test) =>
                Test({
                  name: test.name,
                  status: test.status,
                  statusLabels: { passed: 'Réussi : ', failed: 'Échec : ' },
                  children:
                    test.message === undefined
                      ? undefined
                      : TestError({
                          children: html`${TestErrorMessage({ children: test.message })}${TestErrorStack({ children: test.stack })}`,
                        }),
                }),
              ),
            })}
          `,
        })
      }),
    })}
  `,
})
```

La démo la montre dans une conversation, après la ligne de la commande en cours. `TestResults` et `TestSuite` s'écrivent dans `() =>` : leurs parties lisent le résumé et le statut dans leur contexte — voir [composition](/fr/nebula/composition).

Écrivez `TestErrorMessage` et `TestErrorStack` sans espace entre eux : le bloc de code garde les espaces tels quels.

## Exemples

### L'en-tête par défaut

Sans enfants, `TestResults` construit son en-tête à partir de `summary` : « Ran 15 tests, 2 failed, 1 skipped », puis la durée.

```ts
TestResults({
  summary: { passed: 12, failed: 2, skipped: 1, total: 15, duration: 3245 },
  children: () => html`
    ${TestResultsHeader({})}
    ${TestResultsContent({ children: … })}
  `,
})
```

### Une barre de progression

`TestResultsProgress` dessine la part des tests réussis et celle des échecs, avec « 12/15 tests passed » dessous :

```ts
TestResultsContent({ children: html`${TestResultsProgress({ children: '12 tests réussis sur 15' })}${suites}` })
```

### Un test encore en cours

`status` est réactif : un test peut passer de `running`, qui miroite avec une icône qui tourne, à `passed` ou `failed`.

```ts
const status = signal<TestResultStatus>('running')
Test({ name: 'débite la carte enregistrée', status, duration: 45 })
```

## API

### TestResults

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `summary` | `Reactive<TestRunSummary \| undefined>` | — | `{ passed, failed, skipped, total, duration? }`, la durée en millisecondes. |
| `open` | `Reactive<boolean>` | — | État contrôlé. Exige `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelé à chaque bascule. |
| `defaultOpen` | `boolean` | si un test a échoué | État de départ, hors contrôle. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la colonne. |
| `children` | `Parts` | un en-tête | L'en-tête et le contenu, construits dans `() =>`. |

### TestResultsHeader

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | résumé et durée | Le titre. |
| `icon` | `Slot` | un terminal | Le pictogramme avant le titre. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du déclencheur. |

### TestResultsSummary, TestResultsDuration

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | tiré de `summary` | « Ran 5 tests, 1 failed » ; « 3.25s ». La durée n'affiche rien sans durée. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la partie. |

### TestResultsProgress

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | « 4/5 tests passed » et la part | Remplace la ligne sous la barre. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la boîte. |

### TestResultsContent, TestSuiteContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les suites, ou les tests. |
| `class` | `Reactive<string>` | — | Sur la boîte intérieure, qui porte le filet gauche et le retrait. |

### TestSuite

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `name` | `Reactive<string>` | — | Le nom de la suite. |
| `status` | `Reactive<'passed' \| 'failed' \| 'skipped' \| 'running'>` | — | `failed` passe sa ligne en rouge, `running` la fait miroiter. |
| `open`, `onOpenChange`, `defaultOpen` | | si elle a échoué | Comme sur `TestResults`. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la racine. |
| `children` | `Parts` | — | Le nom et le contenu, construits dans `() =>`. |

### TestSuiteName

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | le nom de la suite | Le titre. |
| `icon` | `Slot` | un fichier de code | Le pictogramme avant le titre. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du déclencheur. |

### TestSuiteStats

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `passed`, `failed`, `skipped` | `Reactive<number>` | `0` | Les comptes. |
| `children` | `Slot` | « 3 passed, 1 failed » | Remplace le texte. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la partie. |

### Test

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `name` | `Reactive<string>` | — | Le nom du test. |
| `status` | `Reactive<'passed' \| 'failed' \| 'skipped' \| 'running'>` | — | Une coche, une croix, un cercle ou une icône qui tourne. |
| `duration` | `Reactive<number \| undefined>` | — | En millisecondes, après le nom. |
| `row` | `Parts` | statut, nom, durée | Ce que montre la ligne, construit dans `() =>`. |
| `statusLabels` | `Partial<Record<status, string>>` | `"Passed: "`, `"Failed: "`… | Ce qu'un lecteur d'écran entend avant le nom. |
| `children` | `Slot` | — | Des détails, souvent un `TestError`. S'ils sont donnés, le test se déplie pour les montrer. |
| `defaultOpen` | `boolean` | s'il a échoué | Si les détails sont ouverts au départ. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la ligne. |

### TestStatus, TestName, TestDuration, TestError, TestErrorMessage, TestErrorStack

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | tiré du test | Le pictogramme, le nom, la durée ; le texte de l'erreur. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la partie. |

`TestError` est un petit [CodeBlock](/fr/nebula/components/code-block) qui renvoie les longues lignes à la ligne et s'arrête à `max-h-64`.

`formatTestCounts(summary)` et `formatTestDuration(ms)` donnent les textes par défaut.

## Accessibilité

Chaque ligne qui se déplie est un `<button>` natif avec `aria-expanded` et `aria-controls` ; ce qui est fermé est `hidden`. Le pictogramme d'un test est masqué aux lecteurs d'écran : `TestStatus` dit le statut en mots avant le nom (« Échec : réessaie une carte refusée »), car le pictogramme et le rouge ne le disent qu'à l'œil. Traduisez ces mots avec `statusLabels`. La ligne d'une suite ne dit rien de son statut en dehors de sa couleur : mettez les comptes dans son titre, comme la démo. Le bloc de code de l'erreur défile au clavier.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Ouvre ou ferme l'exécution, une suite ou un test. |
