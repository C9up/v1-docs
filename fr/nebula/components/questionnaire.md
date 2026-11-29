# Questionnaire

Une enquête, une question par étape. Il réutilise [Input](/fr/nebula/components/input), [Textarea](/fr/nebula/components/textarea), [Progress](/fr/nebula/components/progress) et les classes de [Button](/fr/nebula/components/button), si bien que ce composant est surtout la machine à états qui les pilote — quelle question est affichée, ce qui a été répondu, et si le lecteur peut avancer. Les choix sont dessinés comme des cartes posées sur des boutons radio et des cases à cocher natifs, comme dans le style radix-nova de shadcn.

Trois décisions le façonnent, chacune avec sa mauvaise réponse évidente. **Le compteur d'étapes est annoncé**, pour qu'un utilisateur de lecteur d'écran ne subisse pas une suite de changements de page inexpliqués. **Les réponses survivent au retour en arrière** : revenir à la question précédente puis repartir garde ce qui a été donné, plutôt que de punir le lecteur d'avoir vérifié. **Une question obligatoire bloque Suivant, et dit pourquoi** — au lieu d'un bouton désactivé en silence — et seulement après une tentative, pour que l'enquête ne s'ouvre pas sur un reproche.

```sh
ream nebula:add questionnaire
```

Organisme · `organisms/Questionnaire.ts` · [Button](/fr/nebula/components/button), [Input](/fr/nebula/components/input), [Progress](/fr/nebula/components/progress), [Textarea](/fr/nebula/components/textarea)

## Utilisation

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
    prompt: 'Que doit construire l’agent ensuite ?',
    description: 'Choisissez une direction ou décrivez une autre tâche.',
    options: [
      { value: 'tool-calls', label: choice('Chronologie des appels d’outils', 'Montrer ce que l’agent a lancé et ce qui est revenu.') },
      { value: 'approvals', label: choice('Points de validation', 'Demander avant les actions sensibles ou destructrices.') },
      { value: 'handoffs', label: choice('Passages aux sous-agents', 'Rendre le travail délégué et ses résultats plus faciles à suivre.') },
    ],
  },
  {
    id: 'signals',
    type: 'multiple',
    prompt: 'Que doit contenir chaque point d’avancement ?',
    description: 'Cochez tout ce qui s’applique, ou passez cette question.',
    options: [
      { value: 'progress', label: 'Avancement' },
      { value: 'decisions', label: 'Décisions' },
      { value: 'risks', label: 'Risques' },
      { value: 'next-step', label: 'Prochaine étape' },
    ],
  },
  {
    id: 'timing',
    type: 'single',
    required: true,
    prompt: 'Quand le travail doit-il commencer ?',
    description: 'Choisissez quand l’agent doit commencer.',
    options: [
      { value: 'now', label: 'Commencer maintenant' },
      { value: 'next-cycle', label: 'Prochain cycle de développement' },
      { value: 'backlog', label: 'L’ajouter au backlog' },
    ],
  },
]

const text = (answer: Answers[string] | undefined) =>
  answer === undefined ? 'Aucun' : typeof answer === 'string' ? answer : answer.join(', ') || 'Aucun'

Questionnaire({
  class: 'mx-auto max-w-md',
  questions,
  backLabel: 'Retour',
  nextLabel: 'Suivant',
  skipLabel: 'Passer',
  submitLabel: 'Enregistrer le plan',
  progressLabel: 'Progression',
  counterLabel: (position, total) => `Question ${position} sur ${total}`,
  onComplete: (answers) =>
    sonnerToast('Plan de l’agent enregistré', {
      description: `Direction : ${text(answers.direction)} · Points d’avancement : ${text(answers.signals)} · Moment : ${text(answers.timing)}`,
    }),
})
```

`onComplete` reçoit `{ direction: 'approvals', signals: ['progress', 'risks'], timing: 'now' }` — chaque réponse rangée sous l'`id` de sa question, une liste pour une question `multiple`. La démo l'affiche dans un toast [Sonner](/fr/nebula/components/sonner), qui demande un `Sonner` monté sur la page.

## Exemples

### Les trois sortes de question

```ts
import type { Question } from '@c9up/nebula'

const questions: Question[] = [
  {
    id: 'plan',
    type: 'single',
    prompt: 'Quelle formule utilisez-vous ?',
    options: [
      { value: 'free', label: 'Gratuite' },
      { value: 'team', label: 'Équipe', description: "Jusqu'à 20 places" },
    ],
  },
  {
    id: 'features',
    type: 'multiple',
    prompt: "Qu'utilisez-vous ?",
    description: "Cochez tout ce qui s'applique.",
    options: [
      { value: 'reports', label: 'Les rapports' },
      { value: 'exports', label: 'Les exports' },
      { value: 'api', label: "L'API" },
    ],
  },
  { id: 'feedback', type: 'text', prompt: 'Autre chose ?', placeholder: 'Facultatif', multiline: true },
]
```

`single` rend une liste de cartes à bouton radio, `multiple` une liste de cartes à case à cocher, `text` un champ — une zone de texte de quatre lignes avec `multiline`. Toute la carte est la cible du clic. Typez la liste en `Question[]` quand elle est déclarée à part de l'appel, pour que chaque objet soit vérifié contre sa propre sorte.

### Obligatoire, et passer

Une question en `required: true` retient le lecteur tant qu'elle n'a pas de réponse : Suivant affiche la raison sous la question au lieu d'avancer. Toute autre question a un bouton Passer à côté de Suivant, qui avance sans rien enregistrer. Retour est désactivé sur la première question. `skippable: false` retire Passer partout :

```ts
Questionnaire({ questions, skippable: false, onComplete: (answers) => save(answers) })
```

Une réponse texte faite seulement d'espaces compte comme sans réponse ; une question `multiple` a sa réponse dès qu'une case est cochée.

### Lire les réponses

Une réponse est une `string` pour `single` et `text`, et un `readonly string[]` pour `multiple`. Une question jamais répondue n'a aucune entrée. Passer n'enregistre rien et n'efface rien : une réponse donnée avant un retour en arrière garde son entrée, et une réponse vidée par le lecteur reste en `''` ou `[]` :

```ts
import type { Answers } from '@c9up/nebula'

function summarise(answers: Answers): string {
  const features = answers.features
  const count = Array.isArray(features) ? features.length : 0
  return `${answers.plan ?? 'aucune formule'}, ${count} fonctions`
}
```

### Enregistrer au fil de l'eau

`onAnswerChange` est appelé à chaque changement — chaque frappe dans une réponse texte, chaque case cochée — avec l'`id` de la question et la réponse entière :

```ts
Questionnaire({
  questions,
  onAnswerChange: (id, answer) => saveDraft(id, answer),
  onComplete: (answers) => save(answers),
})
```

### Dans une autre langue

```ts
Questionnaire({
  questions,
  onComplete: (answers) => save(answers),
  backLabel: 'Retour',
  nextLabel: 'Suivant',
  skipLabel: 'Passer',
  submitLabel: 'Envoyer',
  progressLabel: 'Progression',
  counterLabel: (position, total) => `Question ${position} sur ${total}`,
})
```

### Sans barre de progression

`showProgress: false` retire la barre, et le compteur avec — pour une enquête de deux questions, ou une enquête placée dans une page qui dit déjà au lecteur où il en est. C'est aussi le compteur qui annonce chaque étape : sans lui, un lecteur d'écran n'apprend rien quand la question change.

```ts
Questionnaire({ questions, showProgress: false, onComplete: (answers) => save(answers) })
```

## API

### Questionnaire

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `questions` | `readonly Question[]` | — | Les questions, dans l'ordre. Lues une fois : la longueur de l'enquête est fixée à sa construction. |
| `onComplete` | `(answers: Answers) => void` | — | Appelé par Envoyer sur la dernière question, ou par Passer à cet endroit. |
| `onAnswerChange` | `(id: string, answer: Answer) => void` | — | Appelé à chaque changement d'une réponse. |
| `skippable` | `boolean` | `true` | Proposer Passer sur les questions non obligatoires. |
| `showProgress` | `boolean` | `true` | La barre de progression et le compteur d'étapes. |
| `backLabel` | `string` | `'Back'` | Le texte du bouton Retour. |
| `nextLabel` | `string` | `'Next'` | Le texte du bouton Suivant. |
| `skipLabel` | `string` | `'Skip'` | Le texte du bouton Passer. |
| `submitLabel` | `string` | `'Submit'` | Ce que dit Suivant sur la dernière question. |
| `progressLabel` | `string` | `'Questionnaire progress'` | Le nom accessible de la barre de progression. |
| `counterLabel` | `(position: number, total: number) => string` | `` `Question ${position} of ${total}` `` | Le compteur sous la barre. |
| `requiredLabel` | `string` | `'This question needs an answer before you can continue.'` | Le message sous une question obligatoire après un Suivant bloqué. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la racine. |

### Question

`Question` vaut `SingleChoiceQuestion | MultipleChoiceQuestion | FreeformQuestion`. Toutes les sortes ont :

| Champ | Type | Description |
|---|---|---|
| `id` | `string` | Clé stable ; la réponse est rangée sous elle, et un formulaire autour du questionnaire la poste sous ce nom. |
| `prompt` | `Child` | La question, rendue comme titre de l'étape. |
| `description` | `Child` | Affichée sous la question. Facultative. |
| `required` | `boolean` | Bloque Suivant tant qu'il n'y a pas de réponse. Facultatif. |

| Sorte | `type` | Champs propres |
|---|---|---|
| `SingleChoiceQuestion` | `'single'` | `options: readonly QuestionOption[]` |
| `MultipleChoiceQuestion` | `'multiple'` | `options: readonly QuestionOption[]` |
| `FreeformQuestion` | `'text'` | `placeholder?: string`, `multiline?: boolean` — une zone de texte au lieu d'un champ |

`QuestionOption` vaut `{ value: string; label: Child; description?: Child }`.

### Answer, Answers

`Answer` vaut `string | readonly string[]` — une valeur pour `single` et `text`, un ensemble pour `multiple`. `Answers` vaut `Readonly<Record<string, Answer>>`, indexé par `id` de question.

### isAnswered

`isAnswered(question: Question, answer: Answer | undefined): boolean` — si une réponse compte pour cette question : une chaîne non vide, ou au moins un choix pour `multiple`. C'est le test qu'applique une question obligatoire.

## Accessibilité

La racine est une `<section>` décrite par le compteur d'étapes, et le compteur est `aria-live="polite"` (l'un et l'autre seulement tant que `showProgress` est actif) : passer à la question suivante annonce « Question 3 of 8 ». La barre est un [Progress](/fr/nebula/components/progress) nommé par `progressLabel`. Chaque question est un `<fieldset>` : son `<legend>` contient l'énoncé en `<h2>`. Les choix sont ainsi nommés comme un groupe, et la navigation par titres trouve toujours l'énoncé. L'astérisque d'une question obligatoire est `aria-hidden`.

La raison du blocage d'une question obligatoire est un paragraphe `role="alert"`, vide jusqu'à une tentative bloquée, si bien qu'il est annoncé dès qu'il apparaît. Les contrôles de la réponse — le champ texte, ou chaque bouton radio ou case à cocher — sont alors marqués `aria-invalid` et reliés à ce paragraphe par `aria-describedby`.

Le composant ne gère aucune touche lui-même : le clavier est celui de ses contrôles natifs — les flèches passent d'un bouton radio à l'autre dans une question, <kbd>Espace</kbd> coche ou décoche une case, <kbd>Tab</kbd> passe de l'un à l'autre et aux boutons.

Les boutons radio d'une question portent un nom créé pour ce questionnaire : deux questionnaires sur une même page ne partagent jamais un groupe radio, dans un formulaire ou non. Un formulaire autour du questionnaire reçoit quand même toutes les réponses : chacune est un champ caché nommé par l'`id` de sa question.

Les textes des boutons, le nom de la barre, le compteur et le message de blocage (`requiredLabel`) sont des props — voir [langues](/fr/nebula/languages).
