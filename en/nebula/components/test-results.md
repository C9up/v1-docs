# TestResults

A test run, folded into suites and tests: "Ran 5 tests, 1 failed". Opened, each suite is a line that unfolds to its tests, and a failed test unfolds to its error. The run, a suite and a test open by default where something failed, and their lines turn red.

It is built on [Trace](/en/nebula/components/trace) and [CodeBlock](/en/nebula/components/code-block).

```sh
ream nebula:add test-results
```

Organism · `organisms/TestResults.ts` · [Trace](/en/nebula/components/trace), [CodeBlock](/en/nebula/components/code-block)

## Usage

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
      { name: 'adds an item', status: 'passed' },
      { name: 'removes an item', status: 'passed' },
      { name: 'applies a discount code', status: 'passed' },
    ],
  },
  {
    name: 'payment.test.ts',
    tests: [
      { name: 'charges the saved card', status: 'passed' },
      {
        name: 'retries a declined card',
        status: 'failed',
        message: 'Expected 2 charge attempts, received 1',
        stack: '  at Object.<anonymous> (src/payment.test.ts:58:22)',
      },
    ],
  },
]
const counts = (total: number, failed: number): string => (failed > 0 ? `${total} tests, ${failed} failed` : `${total} tests`)
const all = suites.flatMap((suite) => suite.tests)
const failed = all.filter((test) => test.status === 'failed').length

TestResults({
  summary: { passed: all.length - failed, failed, skipped: 0, total: all.length },
  children: () => html`
    ${TestResultsHeader({ children: TestResultsSummary({ children: `Ran ${counts(all.length, failed)}` }) })}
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

The demo shows it in a chat, after the line of the running command. `TestResults` and `TestSuite` go in `() =>`: their parts read the summary and the status from their context — see [composition](/en/nebula/composition).

Write `TestErrorMessage` and `TestErrorStack` with no space between them: the code block keeps whitespace as written.

## Examples

### The default header

Without children, `TestResults` draws its header from `summary`: "Ran 15 tests, 2 failed, 1 skipped", then the duration.

```ts
TestResults({
  summary: { passed: 12, failed: 2, skipped: 1, total: 15, duration: 3245 },
  children: () => html`
    ${TestResultsHeader({})}
    ${TestResultsContent({ children: … })}
  `,
})
```

### A progress bar

`TestResultsProgress` draws the passed and failed shares, and "12/15 tests passed" under it:

```ts
TestResultsContent({ children: html`${TestResultsProgress({})}${suites}` })
```

### A test that is still running

`status` is reactive: a test can go from `running`, which shimmers with a spinner, to `passed` or `failed`.

```ts
const status = signal<TestResultStatus>('running')
Test({ name: 'charges the saved card', status, duration: 45 })
```

## API

### TestResults

| Prop | Type | Default | Description |
|---|---|---|---|
| `summary` | `Reactive<TestRunSummary \| undefined>` | — | `{ passed, failed, skipped, total, duration? }`, the duration in milliseconds. |
| `open` | `Reactive<boolean>` | — | Controlled state. Requires `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every toggle. |
| `defaultOpen` | `boolean` | when a test failed | Starting state when uncontrolled. |
| `class` | `Reactive<string>` | — | Merged with the column's classes. |
| `children` | `Parts` | a header | The header and the content, built in `() =>`. |

### TestResultsHeader

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | summary and duration | The title. |
| `icon` | `Slot` | a terminal | The glyph before the title. |
| `class` | `Reactive<string>` | — | Merged with the trigger's classes. |

### TestResultsSummary, TestResultsDuration

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | from `summary` | "Ran 5 tests, 1 failed"; "3.25s". The duration draws nothing without one. |
| `class` | `Reactive<string>` | — | Merged with the part's classes. |

### TestResultsProgress

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | "4/5 tests passed" and the share | Replaces the line under the bar. |
| `class` | `Reactive<string>` | — | Merged with the box's classes. |

### TestResultsContent, TestSuiteContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The suites, or the tests. |
| `class` | `Reactive<string>` | — | On the inner box, which carries the left rule and the indent. |

### TestSuite

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `Reactive<string>` | — | The suite's name. |
| `status` | `Reactive<'passed' \| 'failed' \| 'skipped' \| 'running'>` | — | `failed` turns its line red, `running` shimmers it. |
| `open`, `onOpenChange`, `defaultOpen` | | when it failed | As on `TestResults`. |
| `class` | `Reactive<string>` | — | Merged with the root's classes. |
| `children` | `Parts` | — | The name and the content, built in `() =>`. |

### TestSuiteName

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | the suite's name | The title. |
| `icon` | `Slot` | a code file | The glyph before the title. |
| `class` | `Reactive<string>` | — | Merged with the trigger's classes. |

### TestSuiteStats

| Prop | Type | Default | Description |
|---|---|---|---|
| `passed`, `failed`, `skipped` | `Reactive<number>` | `0` | The counts. |
| `children` | `Slot` | "3 passed, 1 failed" | Replaces the text. |
| `class` | `Reactive<string>` | — | Merged with the part's classes. |

### Test

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `Reactive<string>` | — | The test's name. |
| `status` | `Reactive<'passed' \| 'failed' \| 'skipped' \| 'running'>` | — | A check, a cross, a circle or a spinner. |
| `duration` | `Reactive<number \| undefined>` | — | In milliseconds, after the name. |
| `row` | `Parts` | status, name, duration | What the line shows, built in `() =>`. |
| `statusLabels` | `Partial<Record<status, string>>` | `"Passed: "`, `"Failed: "`… | What a screen reader hears before the name. |
| `children` | `Slot` | — | Details, usually a `TestError`. Given, the test unfolds to show them. |
| `defaultOpen` | `boolean` | when it failed | Whether the details start open. |
| `class` | `Reactive<string>` | — | Merged with the line's classes. |

### TestStatus, TestName, TestDuration, TestError, TestErrorMessage, TestErrorStack

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | from the test | The glyph, the name, the duration; the error's text. |
| `class` | `Reactive<string>` | — | Merged with the part's classes. |

`TestError` is a small [CodeBlock](/en/nebula/components/code-block) that wraps long lines and stops at `max-h-64`.

`formatTestCounts(summary)` and `formatTestDuration(ms)` give the default texts.

## Accessibility

Each line that unfolds is a native `<button>` with `aria-expanded` and `aria-controls`; what is closed is `hidden`. A test's glyph is hidden from screen readers; `TestStatus` says the status in words before the name instead ("Failed: retries a declined card"), since the glyph and the red say it only to the eye. Translate the words with `statusLabels`. A suite's line says nothing of its status beyond its colour: give its title the counts, as the demo does. The error's code block can be scrolled with the keyboard.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes the run, a suite or a test. |
