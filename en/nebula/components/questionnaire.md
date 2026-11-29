# Questionnaire

A survey, one question per step. It reuses [Input](/en/nebula/components/input), [Textarea](/en/nebula/components/textarea), [Progress](/en/nebula/components/progress) and the [Button](/en/nebula/components/button) classes, so this component is mostly the state machine over them — which question is showing, what has been answered, and whether the reader may move on. Choices are drawn as cards over native radios and checkboxes, as shadcn's radix-nova style draws them.

Three decisions shape it, each with an obvious wrong answer. **The step counter is announced**, so a screen reader user is not left with a series of unexplained page changes. **Answers survive going back**: moving to the previous question and forward again keeps what was given, rather than punishing the reader for checking. **A required question blocks Next, and says why** — instead of a silently disabled button — and only after an attempt, so the survey does not open by scolding.

```sh
ream nebula:add questionnaire
```

Organism · `organisms/Questionnaire.ts` · [Button](/en/nebula/components/button), [Input](/en/nebula/components/input), [Progress](/en/nebula/components/progress), [Textarea](/en/nebula/components/textarea)

## Usage

<Demo name="questionnaire" />

```ts
import { html } from '@c9up/aurora'
import { type Answers, type Question, Questionnaire, sonnerToast } from '@c9up/nebula'

const choice = (title: string, detail: string) =>
  html`<span class="font-medium">${title}</span><span class="text-muted-foreground">${detail}</span>`

const questions: Question[] = [
  {
    id: 'direction',
    type: 'single',
    required: true,
    prompt: 'What should the agent build next?',
    description: 'Choose a direction or describe another task.',
    options: [
      { value: 'tool-calls', label: choice('Tool call timeline', 'Show what the agent ran and what came back.') },
      { value: 'approvals', label: choice('Approval checkpoints', 'Ask before sensitive or destructive actions.') },
      { value: 'handoffs', label: choice('Sub-agent handoffs', 'Make delegated work and results easier to follow.') },
    ],
  },
  {
    id: 'signals',
    type: 'multiple',
    prompt: 'What should every progress update include?',
    description: 'Select all that apply, or skip this question.',
    options: [
      { value: 'progress', label: 'Progress' },
      { value: 'decisions', label: 'Decisions' },
      { value: 'risks', label: 'Risks' },
      { value: 'next-step', label: 'Next step' },
    ],
  },
  {
    id: 'timing',
    type: 'single',
    required: true,
    prompt: 'When should work begin?',
    description: 'Choose when the agent should begin the work.',
    options: [
      { value: 'now', label: 'Start now' },
      { value: 'next-cycle', label: 'Next development cycle' },
      { value: 'backlog', label: 'Add it to the backlog' },
    ],
  },
]

const text = (answer: Answers[string] | undefined) =>
  answer === undefined ? 'None' : typeof answer === 'string' ? answer : answer.join(', ') || 'None'

Questionnaire({
  class: 'mx-auto max-w-md',
  questions,
  nextLabel: 'Next',
  submitLabel: 'Save plan',
  onComplete: (answers) =>
    sonnerToast('Agent plan saved', {
      description: `Direction: ${text(answers.direction)} · Progress signals: ${text(answers.signals)} · Timing: ${text(answers.timing)}`,
    }),
})
```

`onComplete` receives `{ direction: 'approvals', signals: ['progress', 'risks'], timing: 'now' }` — each answer filed under its question's `id`, a list for a `multiple` question. The demo shows it in a [Sonner](/en/nebula/components/sonner) toast, which needs a `Sonner` mounted on the page.

## Examples

### The three kinds of question

```ts
import type { Question } from '@c9up/nebula'

const questions: Question[] = [
  {
    id: 'plan',
    type: 'single',
    prompt: 'Which plan are you on?',
    options: [
      { value: 'free', label: 'Free' },
      { value: 'team', label: 'Team', description: 'Up to 20 seats' },
    ],
  },
  {
    id: 'features',
    type: 'multiple',
    prompt: 'What do you use?',
    description: 'Tick everything that applies.',
    options: [
      { value: 'reports', label: 'Reports' },
      { value: 'exports', label: 'Exports' },
      { value: 'api', label: 'The API' },
    ],
  },
  { id: 'feedback', type: 'text', prompt: 'Anything else?', placeholder: 'Optional', multiline: true },
]
```

`single` renders a list of radio cards, `multiple` a list of checkbox cards, `text` an input — a four-row textarea with `multiline`. The whole card is the click target. Type the list as `Question[]` when it is declared apart from the call, so each object is checked against its own kind.

### Required, and skipping

A question with `required: true` keeps the reader on it until it is answered: Next shows the reason under the question instead of moving on. Every other question has a Skip button beside Next, which moves on without recording anything. Back is disabled on the first question. `skippable: false` removes Skip everywhere:

```ts
Questionnaire({ questions, skippable: false, onComplete: (answers) => save(answers) })
```

A text answer of only spaces counts as unanswered; a `multiple` question is answered once one box is ticked.

### Reading the answers

An answer is a `string` for `single` and `text`, and a `readonly string[]` for `multiple`. A question never answered has no entry at all. Skip records nothing and erases nothing: an answer given before going back keeps its entry, and one cleared by the reader stays as `''` or `[]`:

```ts
import type { Answers } from '@c9up/nebula'

function summarise(answers: Answers): string {
  const features = answers.features
  const count = Array.isArray(features) ? features.length : 0
  return `${answers.plan ?? 'no plan'}, ${count} features`
}
```

### Saving as the reader goes

`onAnswerChange` is called on every change — each keystroke in a text answer, each tick — with the question's `id` and the whole answer:

```ts
Questionnaire({
  questions,
  onAnswerChange: (id, answer) => saveDraft(id, answer),
  onComplete: (answers) => save(answers),
})
```

### In another language

```ts
Questionnaire({
  questions,
  onComplete: (answers) => save(answers),
  backLabel: 'Zurück',
  nextLabel: 'Weiter',
  skipLabel: 'Überspringen',
  submitLabel: 'Absenden',
  progressLabel: 'Fortschritt',
  counterLabel: (position, total) => `Frage ${position} von ${total}`,
})
```

### Without the progress bar

`showProgress: false` removes the bar and the counter with it — for a survey of two questions, or one shown inside a page that already says where the reader is. The counter is also what announces each step, so without it a screen reader is told nothing when the question changes.

```ts
Questionnaire({ questions, showProgress: false, onComplete: (answers) => save(answers) })
```

## API

### Questionnaire

| Prop | Type | Default | Description |
|---|---|---|---|
| `questions` | `readonly Question[]` | — | The questions, in order. Read once: the survey's length is fixed when it is built. |
| `onComplete` | `(answers: Answers) => void` | — | Called by Submit on the last question, or by Skip there. |
| `onAnswerChange` | `(id: string, answer: Answer) => void` | — | Called on every change to an answer. |
| `skippable` | `boolean` | `true` | Offer Skip on questions that are not required. |
| `showProgress` | `boolean` | `true` | The progress bar and the step counter. |
| `backLabel` | `string` | `'Back'` | The Back button's text. |
| `nextLabel` | `string` | `'Next'` | The Next button's text. |
| `skipLabel` | `string` | `'Skip'` | The Skip button's text. |
| `submitLabel` | `string` | `'Submit'` | What Next says on the last question. |
| `progressLabel` | `string` | `'Questionnaire progress'` | The progress bar's accessible name. |
| `counterLabel` | `(position: number, total: number) => string` | `` `Question ${position} of ${total}` `` | The counter under the bar. |
| `requiredLabel` | `string` | `'This question needs an answer before you can continue.'` | The message under a required question after a blocked Next. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |

### Question

`Question` is `SingleChoiceQuestion | MultipleChoiceQuestion | FreeformQuestion`. Every kind has:

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Stable key; the answer is filed under it, and posted under it by a form around the questionnaire. |
| `prompt` | `Child` | The question, rendered as the step's heading. |
| `description` | `Child` | Shown under the prompt. Optional. |
| `required` | `boolean` | Blocks Next until answered. Optional. |

| Kind | `type` | Own fields |
|---|---|---|
| `SingleChoiceQuestion` | `'single'` | `options: readonly QuestionOption[]` |
| `MultipleChoiceQuestion` | `'multiple'` | `options: readonly QuestionOption[]` |
| `FreeformQuestion` | `'text'` | `placeholder?: string`, `multiline?: boolean` — a textarea instead of an input |

`QuestionOption` is `{ value: string; label: Child; description?: Child }`.

### Answer, Answers

`Answer` is `string | readonly string[]` — a value for `single` and `text`, a set for `multiple`. `Answers` is `Readonly<Record<string, Answer>>`, keyed by question `id`.

### isAnswered

`isAnswered(question: Question, answer: Answer | undefined): boolean` — whether an answer counts for that question: a non-blank string, or at least one choice for `multiple`. It is the test a required question applies.

## Accessibility

The root is a `<section>` described by the step counter, and the counter is `aria-live="polite"` (both only while `showProgress` is on): moving to the next question announces "Question 3 of 8". The bar is a [Progress](/en/nebula/components/progress) named by `progressLabel`. Each question is a `<fieldset>`: its `<legend>` holds the prompt as an `<h2>`, so the choices are named as a group and heading navigation still lands on the prompt. The asterisk on a required one is `aria-hidden`.

The reason a required question blocks is a `role="alert"` paragraph, empty until a blocked attempt, so it is announced the moment it appears. The answer's controls — the text field, or each radio or checkbox — are then marked `aria-invalid` and pointed at that paragraph through `aria-describedby`.

The component handles no key of its own: the keyboard is that of its native controls — the arrow keys move between the radios of a question, <kbd>Space</kbd> toggles a checkbox, <kbd>Tab</kbd> moves between them and the buttons.

The radios of a question carry a name minted for that questionnaire, so two questionnaires on one page never share a radio group, inside a form or not. A form around the questionnaire still gets every answer: each is a hidden field named by its question `id`.

The button texts, the bar's name, the counter and the blocking message (`requiredLabel`) are props — see [languages](/en/nebula/languages).
