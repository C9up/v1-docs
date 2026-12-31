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

A question with `required: true` keeps the reader on it until it is answered: Next shows the reason under the question instead of moving on. Every other question has a Skip button beside Next, which drops the answer given there and moves on. Back is disabled on the first question. `skippable: false` removes Skip everywhere:

```ts
Questionnaire({ questions, skippable: false, onComplete: (answers) => save(answers) })
```

A text answer of only spaces counts as unanswered; a `multiple` question is answered once one box is ticked. A field whose text the browser refuses (an ill-formed e-mail, a number out of bounds) also keeps the reader on the question, required or not, and shows the browser's own message.

### Reading the answers

An answer is a `string` for `single` and `text`, and a `readonly string[]` for `multiple`. A question with no answer has no entry: never answered, skipped, or emptied by the reader. Only the questions of the path walked are there:

```ts
import type { Answers } from '@c9up/nebula'

function summarise(answers: Answers): string {
  const features = answers.features
  const count = Array.isArray(features) ? features.length : 0
  return `${answers.plan ?? 'no plan'}, ${count} features`
}
```

### Saving as the reader goes

`onAnswerChange` is called on every change — each keystroke in a text answer, each tick — with the question's `id` and the whole answer (`''` or `[]` once emptied):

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

### Conditional steps

A question can depend on what came before. `when` receives the answers so far and says whether the question is asked at all; `next` says where answering leads when it is not the following question — an id, a map from answer to id, or a function. `QUESTIONNAIRE_END` as a target finishes the survey there.

<Demo name="questionnaire-conditional" />

```ts
import { Questionnaire, QUESTIONNAIRE_END, type Question } from '@c9up/nebula'

const questions: Question[] = [
  {
    id: 'employed',
    type: 'single',
    required: true,
    prompt: 'Are you employed?',
    options: [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }],
    next: { no: 'mood' }, // answer -> id
  },
  { id: 'employer', type: 'text', prompt: 'Where do you work?', when: (answers) => answers.employed === 'yes' },
  { id: 'mood', type: 'scale', prompt: 'How is your week going?', min: 1, max: 5, minLabel: 'Rough', maxLabel: 'Great' },
]
```

`next` is a string (always that id), a `Record<answerValue, id>`, or `(answer, answers) => id | null | undefined`; `null` or `undefined` falls back to the following question. The counter and the progress bar follow the path the answers give: "Question 1 of 2" becomes "Question 1 of 3" the moment an answer calls for another question, and Back retraces the questions actually visited. `when`, `next`, the counter, `onComplete` and the posted form only see the answers of the path walked: go back, change an answer, and what was answered on the branch left behind counts for nothing — it comes back if the reader takes that branch again. A `next` that loops back is cut at the first repeat.

### More kinds of question

Beside `single`, `multiple` and `text`: `number` (`min`, `max`, `step`), `date` (`min`, `max`), `email`, and `scale` — a row of numbered choices from `min` (default 1) to `max` (default 5), with `minLabel` and `maxLabel` under the ends. `text` takes an `inputType` (`'url'`, `'tel'`, `'password'`, `'search'`, `'time'`, ...) for the other native input types. Every answer is a string, the scale's included (`'3'`).

```ts
const questions: Question[] = [
  { id: 'seats', type: 'number', prompt: 'How many seats?', min: 1, max: 500 },
  { id: 'start', type: 'date', prompt: 'Start date?', min: '2026-01-01' },
  { id: 'email', type: 'email', prompt: 'Your email?', required: true },
  { id: 'site', type: 'text', inputType: 'url', prompt: 'Your website?' },
  { id: 'nps', type: 'scale', prompt: 'How likely are you to recommend us?', min: 0, max: 10, minLabel: 'Not at all', maxLabel: 'Very likely' },
]
```

### Written by parts

The array form is built from the parts below, and you can write them yourself — the markup of shadcn's questionnaire, one part per piece. The root takes `children` in place of `questions`.

<Demo name="questionnaire-parts" />

```ts
import { html } from '@c9up/aurora'
import {
  Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireDescription,
  QuestionnaireError, QuestionnaireInput, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious,
  QuestionnaireProgress, QuestionnaireSkip, QuestionnaireSubmit, QuestionnaireTitle,
} from '@c9up/nebula'

Questionnaire({
  shortcuts: 'letters',
  onComplete: (answers) => save(answers),
  children: () => html`
    ${QuestionnaireProgress({})}
    ${QuestionnaireItem({
      name: 'plan',
      required: true,
      children: () => html`
        ${QuestionnaireTitle({ children: 'Which plan are you on?' })}
        ${QuestionnaireDescription({ children: 'Pick one.' })}
        ${QuestionnaireChoices({
          children: () => html`
            ${QuestionnaireChoice({ value: 'free', children: 'Free' })}
            ${QuestionnaireChoice({ value: 'team', children: 'Team' })}
          `,
        })}
        ${QuestionnaireError({})}
      `,
    })}
    ${QuestionnaireItem({
      name: 'why',
      children: () => html`${QuestionnaireTitle({ children: 'Why?' })}${QuestionnaireInput({ placeholder: 'Optional' })}`,
    })}
    ${QuestionnaireActions({
      children: html`${QuestionnairePrevious({})}${QuestionnaireSkip({})}${QuestionnaireNext({})}${QuestionnaireSubmit({})}`,
    })}
  `,
})
```

Write the items as plain siblings: they register in the order written, and an item inside an accessor that adds or removes it would shift the path. Content passed to a part is a function (`() => html...`), because the parts find the questionnaire through the context the root provides while it builds them.

### Answers given by the markup, or held by the app

`defaultChecked` on a choice and `defaultValue` on a field are the answers the survey starts with. `checked` and `value` (a value or a signal) are held by the app: the control shows what they say, and a change the app does not follow is reverted. `onChange` receives the native event — a choice's `change`, a field's `input`; on a choice, `preventDefault()` leaves the answer as it was.

```ts
const plan = signal('team')

QuestionnaireChoice({
  value: 'team',
  checked: () => plan() === 'team',
  onChange: () => plan('team'),
  children: 'Team',
})

QuestionnaireInput({ defaultValue: 'Zurich', 'aria-label': 'City' })
```

`form.reset()`, or a reset button, brings back the defaults, forgets the other answers and the skips, and returns to the first question.

### A choice and a free field

An item can hold both, for an "Other" answer. In a single item the last one used is the answer: typing unchecks the choice, picking a choice leaves the text in the field but out of the answer. In a `multiple` item both count, the text last. An empty field posts nothing once script runs. Write the field after the choices.

### Knowing the items before they render

`items` is the list shadcn's root takes: `{ name, disabled?, required?, choices?: { value, disabled? }[] }`. Its order is the order of the survey, the counter counts its items even before they are written, a shortcut follows a choice's place in `choices`, and an item written but left out of the list is not part of the survey.

```ts
Questionnaire({
  items: [{ name: 'plan', choices: [{ value: 'free' }, { value: 'team' }] }, { name: 'why' }],
  shortcuts: 'letters',
  children: () => html`...`,
})
```

### Without script

Before its script runs — slow network, blocked or failed script — the questionnaire is a normal form: every question is rendered, each control carries its question's name, and one Submit button posts it. A native `required` is set only where every path asks the question: not on one with a `when`, nor on one a `next` can jump over, which would block the sending. In an item that has choices and a free field, both post under the item's name, the field even when it is empty: on the server, read all the values and drop the empty ones. That item has no native `required`. Set `action` and `method` and it works on a page with no script at all. Once script runs it shows one question at a time, checks the required ones itself (the form turns `novalidate`), and posts each answer once, as a hidden field.

```ts
Questionnaire({ questions, action: '/survey', method: 'post' })
```

Give `onComplete` and the submission is handled in the page; leave it out and the form posts. `form: false` renders a `<section>` for a survey that sits inside a form of your own page.

### Keyboard shortcuts

`shortcuts: 'letters'` (or `'numbers'`) draws a badge beside each choice of the shown question and picks the choice on its key. <kbd>Enter</kbd> in a field, or on a picked choice, moves on; <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Enter</kbd> advances from anywhere in the item. When the question changes, the focus goes to the new one; when Next is blocked, to its field or first choice.

### Holding the shown question

```ts
Questionnaire({ questions, item: current, onItemChange: (id) => current(id), onComplete: save })
```

`item` is the id of the question shown (a signal for a held questionnaire); `defaultItem` starts somewhere other than the first; `onItemChange` is called with the id each time the reader moves.

## API

### Questionnaire

The same component takes either `questions` (the array form) or `children` (the parts).

| Prop | Type | Default | Description |
|---|---|---|---|
| `questions` | `readonly Question[]` | — | The questions, in order. Read once. Leave it out and write `children`. |
| `children` | `Slot` | — | The parts, written by hand, in place of `questions`. |
| `items` | `readonly QuestionnaireItemDefinition[]` | — | The items known before they render: order, membership, shortcuts. Read once. |
| `onComplete` | `(answers: Answers) => void` | — | Called when the survey is finished, with the answers on the path taken. It handles the submission; without it the form posts. |
| `onAnswerChange` | `(id: string, answer: Answer) => void` | — | Called on every change to an answer. |
| `item` | `Reactive<string \| undefined>` | — | The id of the question shown, when you hold it. |
| `defaultItem` | `string` | first of the path | The question shown first. |
| `onItemChange` | `(item: string) => void` | — | Called with the id each time the reader moves. |
| `shortcuts` | `'letters' \| 'numbers'` | — | Key badges beside the choices, and the keys that pick them. |
| `skippable` | `boolean` | `true` | Offer Skip on questions that are not required. |
| `showProgress` | `boolean` | `true` | The progress bar and the step counter (array form). |
| `backLabel` | `string` | `'Back'` | The Back button's text. |
| `nextLabel` | `string` | `'Next'` | The Next button's text. |
| `skipLabel` | `string` | `'Skip'` | The Skip button's text. |
| `submitLabel` | `string` | `'Submit'` | The Submit button's text. |
| `progressLabel` | `string` | `'Questionnaire progress'` | The progress bar's accessible name. |
| `counterLabel` | `(position: number, total: number) => string` | `` `Question ${position} of ${total}` `` | The counter under the bar. |
| `requiredLabel` | `string` | `'This question needs an answer before you can continue.'` | The message under a required question after a blocked Next. |
| `action`, `method`, `id` | `string`, `'get' \| 'post' \| 'dialog'`, `string` | — | The form's own attributes, for a survey that posts without script. |
| `onSubmit` | `(event: SubmitEvent) => void` | — | Called on submit, after the required questions are checked. |
| `form` | `boolean` | `true` | `false` renders a `<section>` in place of the `<form>`. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |

### Question

`Question` is `SingleChoiceQuestion | MultipleChoiceQuestion | FreeformQuestion | NumberQuestion | DateQuestion | EmailQuestion | ScaleQuestion`. Every kind has:

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Stable key; the answer is filed under it, and posted under it by a form around the questionnaire. |
| `prompt` | `Child` | The question, rendered as the step's heading. |
| `description` | `Child` | Shown under the prompt. Optional. |
| `required` | `boolean` | Blocks Next until answered. Optional. |
| `when` | `(answers: Answers) => boolean` | Asked only while it returns true. Optional. |
| `next` | `QuestionnaireNext` | Where answering leads: an id, `Record<answer, id>`, or `(answer, answers) => id`. Optional. |

| Kind | `type` | Own fields |
|---|---|---|
| `SingleChoiceQuestion` | `'single'` | `options: readonly QuestionOption[]` |
| `MultipleChoiceQuestion` | `'multiple'` | `options: readonly QuestionOption[]` |
| `FreeformQuestion` | `'text'` | `placeholder?`, `multiline?` (a textarea), `inputType?: QuestionnaireInputType` |
| `NumberQuestion` | `'number'` | `placeholder?`, `min?`, `max?`, `step?` |
| `DateQuestion` | `'date'` | `min?`, `max?` (ISO dates) |
| `EmailQuestion` | `'email'` | `placeholder?` |
| `ScaleQuestion` | `'scale'` | `min?` (1), `max?` (5), `minLabel?`, `maxLabel?` |

`QuestionOption` is `{ value: string; label: Child; description?: Child }`. `QuestionnaireInputType` is one of `date`, `datetime-local`, `email`, `month`, `number`, `password`, `search`, `tel`, `text`, `time`, `url`, `week`.

### Answer, Answers

`Answer` is `string | readonly string[]` — a value for every kind but `multiple`, which gives a set. `Answers` is `Readonly<Record<string, Answer>>`, keyed by question `id`.

### isAnswered

`isAnswered(question: Question, answer: Answer | undefined): boolean` — whether an answer counts for that question: a non-blank string, or at least one choice for `multiple`. It is the test a required question applies.

### QUESTIONNAIRE_END

The `next` target that finishes the survey: `'questionnaire:end'`.

### The parts

Each part is a component with `class?: Reactive<string>` and a `data-slot`; those below list what else they take. All but `QuestionnaireItem`'s children are `Slot`s.

| Part | `data-slot` | Props | Role |
|---|---|---|---|
| `Questionnaire` | `questionnaire` | see above | The form; provides the context to the parts. |
| `QuestionnaireProgress` | `questionnaire-progress` | `children` (replaces the counter text), `bar` (draw the progress bar), `label`, `counterLabel` | The step counter, `aria-live="polite"`. |
| `QuestionnaireItem` | `questionnaire-item` | `name`, `multiple`, `required`, `disabled`, `invalid`, `when`, `next`, `onStatusChange(status)`, `children` | One question, a `<fieldset>`. `data-status` is `unanswered`, `answered` or `skipped`. |
| `QuestionnaireTitle` | `questionnaire-title` | `children` | The prompt, an `<h2>` in the `<legend>`; an asterisk if required. |
| `QuestionnaireDescription` | `questionnaire-description` | `children` | Text under the title. |
| `QuestionnaireChoices` | `questionnaire-choices` | `children` | The group of choices. |
| `QuestionnaireChoice` | `questionnaire-choice` | `value`, `checked`, `defaultChecked`, `disabled`, `onChange`, `children` | One card over a radio, or a checkbox when the item is `multiple`. |
| `QuestionnaireChoiceDescription` | `questionnaire-choice-description` | `children` | Detail under a choice, linked by `aria-describedby`. |
| `QuestionnaireInput` | `questionnaire-input` | `type`, `value`, `defaultValue`, `onChange`, `aria-label`, `placeholder`, `min`, `max`, `step`, `autocomplete`, `disabled`, `multiline`, `rows` | A text-like field for the item. |
| `QuestionnaireError` | `questionnaire-error` | `children` | The `role="alert"` paragraph; says why a blocked Next is blocked. |
| `QuestionnaireActions` | `questionnaire-actions` | `children` | The row of buttons. |
| `QuestionnairePrevious`, `QuestionnaireSkip`, `QuestionnaireNext`, `QuestionnaireSubmit` | `questionnaire-previous` ... | `children` (the label), `size`, `variant`, `disabled`, `onClick` | The buttons. Skip shows only on a skippable item, Next not on the last, Submit only on the last. `onClick`'s `preventDefault()` keeps the questionnaire where it is. |

Differences from shadcn, kept on purpose: `QuestionnairePrevious` is disabled on the first question where shadcn hides it; the progress bar is the [Progress](/en/nebula/components/progress) atom, so `role="progressbar"` sits on it and the counter stays text; `QuestionnaireInput` takes `multiline`, which shadcn has no part for.

## Accessibility

The root is a `<form>` described by the step counter when a progress part is shown (`form: false` makes it a `<section>`), and the counter is `aria-live="polite"`: moving to the next question announces "Question 3 of 8". The bar is a [Progress](/en/nebula/components/progress) named by `progressLabel`. Each question is a `<fieldset>`: its `<legend>` holds the prompt as an `<h2>`, so the choices are named as a group and heading navigation still lands on the prompt. The asterisk on a required one is `aria-hidden`. Once script runs, a question that is not shown is `hidden` and `inert`.

The reason a required question blocks is a `role="alert"` paragraph, empty until a blocked attempt, so it is announced the moment it appears. The answer's controls — the text field, or each radio or checkbox — are pointed at that paragraph through `aria-describedby`, and marked `aria-invalid` once blocked.

The keyboard is that of the native controls — the arrow keys move between the radios of a question, <kbd>Space</kbd> toggles a checkbox, <kbd>Tab</kbd> moves between them and the buttons — plus <kbd>Enter</kbd> in a field or on a choice to move on, <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Enter</kbd> anywhere in the question, and, with `shortcuts`, one key per choice.

Once script runs, the radios of a question carry a name minted for that questionnaire, so two questionnaires on one page never share a radio group, and they are detached from the form (`form=""`): what the form posts is one hidden field per answer, named by its question `id`, in a form around the questionnaire too.

The button texts, the bar's name, the counter and the blocking message (`requiredLabel`) are props — see [languages](/en/nebula/languages).
