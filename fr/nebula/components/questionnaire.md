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

Une question en `required: true` retient le lecteur tant qu'elle n'a pas de réponse : Suivant affiche la raison sous la question au lieu d'avancer. Toute autre question a un bouton Passer à côté de Suivant, qui abandonne la réponse donnée là et avance. Retour est désactivé sur la première question. `skippable: false` retire Passer partout :

```ts
Questionnaire({ questions, skippable: false, onComplete: (answers) => save(answers) })
```

Une réponse texte faite seulement d'espaces compte comme sans réponse ; une question `multiple` a sa réponse dès qu'une case est cochée. Un champ dont le navigateur refuse le texte (e-mail mal formé, nombre hors bornes) retient aussi le lecteur sur la question, obligatoire ou non, et affiche le message du navigateur.

### Lire les réponses

Une réponse est une `string` pour `single` et `text`, et un `readonly string[]` pour `multiple`. Une question sans réponse n'a aucune entrée : jamais répondue, passée, ou vidée par le lecteur. Seules les questions du chemin parcouru y figurent :

```ts
import type { Answers } from '@c9up/nebula'

function summarise(answers: Answers): string {
  const features = answers.features
  const count = Array.isArray(features) ? features.length : 0
  return `${answers.plan ?? 'aucune formule'}, ${count} fonctions`
}
```

### Enregistrer au fil de l'eau

`onAnswerChange` est appelé à chaque changement — chaque frappe dans une réponse texte, chaque case cochée — avec l'`id` de la question et la réponse entière (`''` ou `[]` une fois vidée) :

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

### Étapes conditionnelles

Une question peut dépendre de ce qui précède. `when` reçoit les réponses données jusque-là et dit si la question est posée ; `next` dit où mène la réponse quand ce n'est pas la question suivante — un id, une table réponse vers id, ou une fonction. `QUESTIONNAIRE_END` comme cible termine l'enquête à cet endroit.

<Demo name="questionnaire-conditional" />

```ts
import { Questionnaire, QUESTIONNAIRE_END, type Question } from '@c9up/nebula'

const questions: Question[] = [
  {
    id: 'employed',
    type: 'single',
    required: true,
    prompt: 'Avez-vous un emploi ?',
    options: [{ value: 'yes', label: 'Oui' }, { value: 'no', label: 'Non' }],
    next: { no: 'mood' }, // réponse -> id
  },
  { id: 'employer', type: 'text', prompt: 'Où travaillez-vous ?', when: (answers) => answers.employed === 'yes' },
  { id: 'mood', type: 'scale', prompt: 'Comment se passe votre semaine ?', min: 1, max: 5, minLabel: 'Difficile', maxLabel: 'Excellente' },
]
```

`next` est une chaîne (toujours cet id), un `Record<valeurDeRéponse, id>`, ou `(answer, answers) => id | null | undefined` ; `null` ou `undefined` retombe sur la question suivante. Le compteur et la barre de progression suivent le chemin que donnent les réponses : « Question 1 sur 2 » devient « Question 1 sur 3 » dès qu'une réponse appelle une autre question, et Retour refait les questions réellement visitées. `when`, `next`, le compteur, `onComplete` et le formulaire posté ne voient que les réponses du chemin parcouru : revenez en arrière, changez une réponse, et ce qui a été répondu sur la branche quittée ne compte plus — on le retrouve si le lecteur reprend cette branche. Un `next` qui boucle est coupé à la première répétition.

### Plus de sortes de question

À côté de `single`, `multiple` et `text` : `number` (`min`, `max`, `step`), `date` (`min`, `max`), `email`, et `scale` — une rangée de choix numérotés de `min` (1 par défaut) à `max` (5 par défaut), avec `minLabel` et `maxLabel` sous les extrémités. `text` accepte un `inputType` (`'url'`, `'tel'`, `'password'`, `'search'`, `'time'`, ...) pour les autres types natifs. Toute réponse est une chaîne, celle de l'échelle comprise (`'3'`).

```ts
const questions: Question[] = [
  { id: 'seats', type: 'number', prompt: 'Combien de places ?', min: 1, max: 500 },
  { id: 'start', type: 'date', prompt: 'Date de début ?', min: '2026-01-01' },
  { id: 'email', type: 'email', prompt: 'Votre e-mail ?', required: true },
  { id: 'site', type: 'text', inputType: 'url', prompt: 'Votre site ?' },
  { id: 'nps', type: 'scale', prompt: 'Nous recommanderiez-vous ?', min: 0, max: 10, minLabel: 'Pas du tout', maxLabel: 'Sans hésiter' },
]
```

### Écrit par parties

La forme tableau est bâtie avec les parties ci-dessous, et vous pouvez les écrire vous-même — le balisage du questionnaire de shadcn, une partie par pièce. La racine prend `children` à la place de `questions`.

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
        ${QuestionnaireTitle({ children: 'Quelle formule utilisez-vous ?' })}
        ${QuestionnaireDescription({ children: 'Choisissez-en une.' })}
        ${QuestionnaireChoices({
          children: () => html`
            ${QuestionnaireChoice({ value: 'free', children: 'Gratuite' })}
            ${QuestionnaireChoice({ value: 'team', children: 'Équipe' })}
          `,
        })}
        ${QuestionnaireError({})}
      `,
    })}
    ${QuestionnaireItem({
      name: 'why',
      children: () => html`${QuestionnaireTitle({ children: 'Pourquoi ?' })}${QuestionnaireInput({ placeholder: 'Facultatif' })}`,
    })}
    ${QuestionnaireActions({
      children: html`${QuestionnairePrevious({})}${QuestionnaireSkip({})}${QuestionnaireNext({})}${QuestionnaireSubmit({})}`,
    })}
  `,
})
```

Écrivez les items comme de simples frères : ils s'enregistrent dans l'ordre d'écriture, et un item placé dans un accesseur qui l'ajoute ou le retire décalerait le chemin. Le contenu donné à une partie est une fonction (`() => html...`), car les parties trouvent le questionnaire par le contexte que la racine fournit pendant qu'elle les construit.

### Réponses données par le balisage, ou tenues par l'application

`defaultChecked` sur un choix et `defaultValue` sur un champ sont les réponses avec lesquelles l'enquête démarre. `checked` et `value` (une valeur ou un signal) sont tenus par l'application : le contrôle montre ce qu'ils disent, et un changement que l'application ne suit pas est annulé. `onChange` reçoit l'événement natif — le `change` d'un choix, l'`input` d'un champ ; sur un choix, `preventDefault()` laisse la réponse telle qu'elle était.

```ts
const plan = signal('team')

QuestionnaireChoice({
  value: 'team',
  checked: () => plan() === 'team',
  onChange: () => plan('team'),
  children: 'Équipe',
})

QuestionnaireInput({ defaultValue: 'Zurich', 'aria-label': 'Ville' })
```

`form.reset()`, ou un bouton de réinitialisation, rétablit les valeurs par défaut, oublie les autres réponses et les questions passées, et revient à la première question.

### Un choix et un champ libre

Un item peut contenir les deux, pour une réponse « Autre ». Dans un item simple, le dernier utilisé fait la réponse : saisir décoche le choix, choisir laisse le texte dans le champ mais hors de la réponse. Dans un item `multiple`, les deux comptent, le texte en dernier. Un champ vide ne poste rien une fois le script lancé. Écrivez le champ après les choix.

### Connaître les items avant leur rendu

`items` est la liste que prend la racine de shadcn : `{ name, disabled?, required?, choices?: { value, disabled? }[] }`. Son ordre est celui de l'enquête, le compteur compte ses items même avant qu'ils soient écrits, un raccourci suit la place du choix dans `choices`, et un item écrit mais absent de la liste ne fait pas partie de l'enquête.

```ts
Questionnaire({
  items: [{ name: 'plan', choices: [{ value: 'free' }, { value: 'team' }] }, { name: 'why' }],
  shortcuts: 'letters',
  children: () => html`...`,
})
```

### Sans script

Avant que son script ne tourne — réseau lent, script bloqué ou en échec — le questionnaire est un formulaire ordinaire : toutes les questions sont rendues, chaque contrôle porte le nom de sa question, et un seul bouton Envoyer le poste. Le `required` natif n'est posé que là où tous les chemins posent la question : ni sur une question à `when`, ni sur une question qu'un `next` peut sauter, qui bloqueraient l'envoi. Dans un item qui a des choix et un champ libre, les deux sont postés sous le nom de l'item, le champ même quand il est vide : côté serveur, lisez toutes les valeurs et écartez les vides. Cet item n'a pas de `required` natif. Avec `action` et `method`, il fonctionne sur une page sans aucun script. Une fois le script lancé, il montre une question à la fois, vérifie lui-même les questions obligatoires (le formulaire passe en `novalidate`) et poste chaque réponse une fois, en champ caché.

```ts
Questionnaire({ questions, action: '/survey', method: 'post' })
```

Donnez `onComplete` et l'envoi est traité dans la page ; sans lui, le formulaire poste. `form: false` rend une `<section>` pour une enquête placée dans un formulaire de votre page.

### Raccourcis clavier

`shortcuts: 'letters'` (ou `'numbers'`) dessine un badge à côté de chaque choix de la question affichée et choisit le choix à sa touche. <kbd>Entrée</kbd> dans un champ, ou sur un choix coché, passe à la suite ; <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Entrée</kbd> avance de n'importe où dans l'item. Quand la question change, le focus va sur la nouvelle ; quand Suivant est bloqué, sur son champ ou son premier choix.

### Tenir la question affichée

```ts
Questionnaire({ questions, item: current, onItemChange: (id) => current(id), onComplete: save })
```

`item` est l'id de la question affichée (un signal pour un questionnaire tenu) ; `defaultItem` démarre ailleurs qu'à la première ; `onItemChange` reçoit l'id à chaque déplacement du lecteur.

## API

### Questionnaire

Le même composant prend soit `questions` (la forme tableau), soit `children` (les parties).

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `questions` | `readonly Question[]` | — | Les questions, dans l'ordre. Lues une fois. Sans elle, écrivez `children`. |
| `children` | `Slot` | — | Les parties, écrites à la main, à la place de `questions`. |
| `items` | `readonly QuestionnaireItemDefinition[]` | — | Les items connus avant leur rendu : ordre, appartenance, raccourcis. Lue une fois. |
| `onComplete` | `(answers: Answers) => void` | — | Appelé à la fin de l'enquête, avec les réponses du chemin suivi. Il prend l'envoi en charge ; sans lui, le formulaire poste. |
| `onAnswerChange` | `(id: string, answer: Answer) => void` | — | Appelé à chaque changement d'une réponse. |
| `item` | `Reactive<string \| undefined>` | — | L'id de la question affichée, quand vous la tenez. |
| `defaultItem` | `string` | première du chemin | La question affichée en premier. |
| `onItemChange` | `(item: string) => void` | — | Appelé avec l'id à chaque déplacement du lecteur. |
| `shortcuts` | `'letters' \| 'numbers'` | — | Badges de touche à côté des choix, et les touches qui les choisissent. |
| `skippable` | `boolean` | `true` | Proposer Passer sur les questions non obligatoires. |
| `showProgress` | `boolean` | `true` | La barre de progression et le compteur d'étapes (forme tableau). |
| `backLabel` | `string` | `'Back'` | Le texte du bouton Retour. |
| `nextLabel` | `string` | `'Next'` | Le texte du bouton Suivant. |
| `skipLabel` | `string` | `'Skip'` | Le texte du bouton Passer. |
| `submitLabel` | `string` | `'Submit'` | Le texte du bouton Envoyer. |
| `progressLabel` | `string` | `'Questionnaire progress'` | Le nom accessible de la barre de progression. |
| `counterLabel` | `(position: number, total: number) => string` | `` `Question ${position} of ${total}` `` | Le compteur sous la barre. |
| `requiredLabel` | `string` | `'This question needs an answer before you can continue.'` | Le message sous une question obligatoire après un Suivant bloqué. |
| `action`, `method`, `id` | `string`, `'get' \| 'post' \| 'dialog'`, `string` | — | Les attributs du formulaire, pour une enquête qui poste sans script. |
| `onSubmit` | `(event: SubmitEvent) => void` | — | Appelé à l'envoi, une fois les questions obligatoires vérifiées. |
| `form` | `boolean` | `true` | `false` rend une `<section>` à la place du `<form>`. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la racine. |

### Question

`Question` vaut `SingleChoiceQuestion | MultipleChoiceQuestion | FreeformQuestion | NumberQuestion | DateQuestion | EmailQuestion | ScaleQuestion`. Toutes les sortes ont :

| Champ | Type | Description |
|---|---|---|
| `id` | `string` | Clé stable ; la réponse est rangée sous elle, et un formulaire autour du questionnaire la poste sous ce nom. |
| `prompt` | `Child` | La question, rendue comme titre de l'étape. |
| `description` | `Child` | Affichée sous la question. Facultative. |
| `required` | `boolean` | Bloque Suivant tant qu'il n'y a pas de réponse. Facultatif. |
| `when` | `(answers: Answers) => boolean` | Posée tant qu'elle renvoie vrai. Facultatif. |
| `next` | `QuestionnaireNext` | Où mène la réponse : un id, `Record<réponse, id>`, ou `(answer, answers) => id`. Facultatif. |

| Sorte | `type` | Champs propres |
|---|---|---|
| `SingleChoiceQuestion` | `'single'` | `options: readonly QuestionOption[]` |
| `MultipleChoiceQuestion` | `'multiple'` | `options: readonly QuestionOption[]` |
| `FreeformQuestion` | `'text'` | `placeholder?`, `multiline?` (une zone de texte), `inputType?: QuestionnaireInputType` |
| `NumberQuestion` | `'number'` | `placeholder?`, `min?`, `max?`, `step?` |
| `DateQuestion` | `'date'` | `min?`, `max?` (dates ISO) |
| `EmailQuestion` | `'email'` | `placeholder?` |
| `ScaleQuestion` | `'scale'` | `min?` (1), `max?` (5), `minLabel?`, `maxLabel?` |

`QuestionOption` vaut `{ value: string; label: Child; description?: Child }`. `QuestionnaireInputType` vaut l'un de `date`, `datetime-local`, `email`, `month`, `number`, `password`, `search`, `tel`, `text`, `time`, `url`, `week`.

### Answer, Answers

`Answer` vaut `string | readonly string[]` — une valeur pour toutes les sortes sauf `multiple`, qui donne un ensemble. `Answers` vaut `Readonly<Record<string, Answer>>`, indexé par `id` de question.

### isAnswered

`isAnswered(question: Question, answer: Answer | undefined): boolean` — si une réponse compte pour cette question : une chaîne non vide, ou au moins un choix pour `multiple`. C'est le test qu'applique une question obligatoire.

### QUESTIONNAIRE_END

La cible de `next` qui termine l'enquête : `'questionnaire:end'`.

### Les parties

Chaque partie est un composant avec `class?: Reactive<string>` et un `data-slot` ; celles ci-dessous listent ce qu'elles prennent en plus. Tous les `children` sont des `Slot`.

| Partie | `data-slot` | Props | Rôle |
|---|---|---|---|
| `Questionnaire` | `questionnaire` | voir plus haut | Le formulaire ; fournit le contexte aux parties. |
| `QuestionnaireProgress` | `questionnaire-progress` | `children` (remplace le texte du compteur), `bar` (dessiner la barre), `label`, `counterLabel` | Le compteur d'étapes, `aria-live="polite"`. |
| `QuestionnaireItem` | `questionnaire-item` | `name`, `multiple`, `required`, `disabled`, `invalid`, `when`, `next`, `onStatusChange(status)`, `children` | Une question, un `<fieldset>`. `data-status` vaut `unanswered`, `answered` ou `skipped`. |
| `QuestionnaireTitle` | `questionnaire-title` | `children` | L'énoncé, un `<h2>` dans la `<legend>` ; un astérisque si obligatoire. |
| `QuestionnaireDescription` | `questionnaire-description` | `children` | Texte sous le titre. |
| `QuestionnaireChoices` | `questionnaire-choices` | `children` | Le groupe de choix. |
| `QuestionnaireChoice` | `questionnaire-choice` | `value`, `checked`, `defaultChecked`, `disabled`, `onChange`, `children` | Une carte sur un bouton radio, ou une case à cocher si l'item est `multiple`. |
| `QuestionnaireChoiceDescription` | `questionnaire-choice-description` | `children` | Détail sous un choix, relié par `aria-describedby`. |
| `QuestionnaireInput` | `questionnaire-input` | `type`, `value`, `defaultValue`, `onChange`, `aria-label`, `placeholder`, `min`, `max`, `step`, `autocomplete`, `disabled`, `multiline`, `rows` | Un champ de type texte pour l'item. |
| `QuestionnaireError` | `questionnaire-error` | `children` | Le paragraphe `role="alert"` ; dit pourquoi Suivant est bloqué. |
| `QuestionnaireActions` | `questionnaire-actions` | `children` | La rangée de boutons. |
| `QuestionnairePrevious`, `QuestionnaireSkip`, `QuestionnaireNext`, `QuestionnaireSubmit` | `questionnaire-previous` ... | `children` (le texte), `size`, `variant`, `disabled`, `onClick` | Les boutons. Passer n'apparaît que sur un item passable, Suivant pas sur le dernier, Envoyer seulement sur le dernier. `preventDefault()` dans `onClick` garde le questionnaire en place. |

Écarts avec shadcn, voulus : `QuestionnairePrevious` est désactivé sur la première question là où shadcn le masque ; la barre est l'atome [Progress](/fr/nebula/components/progress), donc `role="progressbar"` est sur elle et le compteur reste du texte ; `QuestionnaireInput` prend `multiline`, pour lequel shadcn n'a pas de partie.

## Accessibilité

La racine est un `<form>` décrit par le compteur d'étapes quand une partie de progression est affichée (`form: false` en fait une `<section>`), et le compteur est `aria-live="polite"` : passer à la question suivante annonce « Question 3 sur 8 ». La barre est un [Progress](/fr/nebula/components/progress) nommé par `progressLabel`. Chaque question est un `<fieldset>` : son `<legend>` contient l'énoncé en `<h2>`. Les choix sont ainsi nommés comme un groupe, et la navigation par titres trouve toujours l'énoncé. L'astérisque d'une question obligatoire est `aria-hidden`. Une fois le script lancé, une question non affichée est `hidden` et `inert`.

La raison du blocage d'une question obligatoire est un paragraphe `role="alert"`, vide jusqu'à une tentative bloquée, si bien qu'il est annoncé dès qu'il apparaît. Les contrôles de la réponse — le champ texte, ou chaque bouton radio ou case à cocher — sont reliés à ce paragraphe par `aria-describedby`, et marqués `aria-invalid` une fois bloqués.

Le clavier est celui des contrôles natifs — les flèches passent d'un bouton radio à l'autre dans une question, <kbd>Espace</kbd> coche ou décoche une case, <kbd>Tab</kbd> passe de l'un à l'autre et aux boutons — plus <kbd>Entrée</kbd> dans un champ ou sur un choix pour avancer, <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Entrée</kbd> n'importe où dans la question, et, avec `shortcuts`, une touche par choix.

Une fois le script lancé, les boutons radio d'une question portent un nom créé pour ce questionnaire, si bien que deux questionnaires sur une même page ne partagent jamais un groupe radio, et ils sont détachés du formulaire (`form=""`) : le formulaire poste un champ caché par réponse, nommé par l'`id` de sa question, y compris dans un formulaire placé autour du questionnaire.

Les textes des boutons, le nom de la barre, le compteur et le message de blocage (`requiredLabel`) sont des props — voir [langues](/fr/nebula/languages).
