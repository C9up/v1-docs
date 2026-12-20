/** The demos of nebula's Questionnaire parts and conditional steps, by name. */

import { html, type TemplateResult } from '@c9up/aurora'
import {
  type Answers,
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
  sonnerToast,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

const summary = (answers: Answers): string =>
  Object.entries(answers)
    .map(([key, value]) => `${key}: ${typeof value === 'string' ? value : value.join(', ')}`)
    .join(' · ')

/** The same survey as the array form, written part by part. */
function parts(lang: Lang): TemplateResult {
  return html`${Questionnaire({
    class: 'mx-auto max-w-md',
    shortcuts: 'letters',
    onComplete: (answers) => sonnerToast(say(lang, 'Saved', 'Enregistré'), { description: summary(answers) }),
    children: () => html`
      ${QuestionnaireProgress({})}
      ${QuestionnaireItem({
        name: 'plan',
        required: true,
        children: () => html`
          ${QuestionnaireTitle({ children: say(lang, 'Which plan are you on?', 'Quelle formule utilisez-vous ?') })}
          ${QuestionnaireDescription({ children: say(lang, 'Pick one.', 'Choisissez-en une.') })}
          ${QuestionnaireChoices({
            children: () => html`
              ${QuestionnaireChoice({ value: 'free', children: say(lang, 'Free', 'Gratuite') })}
              ${QuestionnaireChoice({ value: 'team', children: say(lang, 'Team', 'Équipe') })}
            `,
          })}
          ${QuestionnaireError({})}
        `,
      })}
      ${QuestionnaireItem({
        name: 'why',
        children: () => html`
          ${QuestionnaireTitle({ children: say(lang, 'Why?', 'Pourquoi ?') })}
          ${QuestionnaireInput({ placeholder: say(lang, 'Optional', 'Facultatif') })}
        `,
      })}
      ${QuestionnaireActions({
        children: html`
          ${QuestionnairePrevious({ children: say(lang, 'Back', 'Retour') })}
          ${QuestionnaireSkip({ children: say(lang, 'Skip', 'Passer') })}
          ${QuestionnaireNext({ children: say(lang, 'Next', 'Suivant') })}
          ${QuestionnaireSubmit({ children: say(lang, 'Send', 'Envoyer') })}
        `,
      })}
    `,
  })}`
}

/** A question asked only after a yes, and a jump past a question. */
function conditional(lang: Lang): TemplateResult {
  const yesNo = [
    { value: 'yes', label: say(lang, 'Yes', 'Oui') },
    { value: 'no', label: say(lang, 'No', 'Non') },
  ]
  return html`${Questionnaire({
    class: 'mx-auto max-w-md',
    backLabel: say(lang, 'Back', 'Retour'),
    nextLabel: say(lang, 'Next', 'Suivant'),
    skipLabel: say(lang, 'Skip', 'Passer'),
    submitLabel: say(lang, 'Send', 'Envoyer'),
    counterLabel: (position, total) => say(lang, `Question ${position} of ${total}`, `Question ${position} sur ${total}`),
    onComplete: (answers) => sonnerToast(say(lang, 'Saved', 'Enregistré'), { description: summary(answers) }),
    questions: [
      {
        id: 'employed',
        type: 'single',
        required: true,
        prompt: say(lang, 'Are you employed?', 'Avez-vous un emploi ?'),
        options: yesNo,
        next: { no: 'mood' },
      },
      {
        id: 'employer',
        type: 'text',
        prompt: say(lang, 'Where do you work?', 'Où travaillez-vous ?'),
        when: (answers) => answers.employed === 'yes',
      },
      {
        id: 'mood',
        type: 'scale',
        prompt: say(lang, 'How is your week going?', 'Comment se passe votre semaine ?'),
        min: 1,
        max: 5,
        minLabel: say(lang, 'Rough', 'Difficile'),
        maxLabel: say(lang, 'Great', 'Excellente'),
      },
    ],
  })}`
}

export const QUESTIONNAIRE: Record<string, Demo> = {
  'questionnaire-parts': parts,
  'questionnaire-conditional': conditional,
}
