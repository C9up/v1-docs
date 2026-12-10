/** The demo of nebula's Stepper, by registry name. */

import { form, html, signal, type TemplateResult } from '@c9up/aurora'
import {
  bind,
  Form,
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperNext,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
  SubmitButton,
  TextField,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

interface Order {
  quantity: string
  name: string
  address: string
  card: string
}

type Problems = Partial<Record<keyof Order, string>>

/** Which fields each step asks for. */
const FIELDS: Record<number, (keyof Order)[]> = {
  1: ['quantity'],
  2: ['name', 'address'],
  3: ['card'],
}

function stepper(lang: Lang): TemplateResult {
  const placed = signal(false)
  const problems = (values: Order): Problems => ({
    ...(!/^[1-9]\d*$/.test(values.quantity)
      ? { quantity: say(lang, 'At least one.', 'Au moins un.') }
      : {}),
    ...(values.name.trim() === '' ? { name: say(lang, 'Your name, please.', 'Votre nom, svp.') } : {}),
    ...(values.address.trim() === ''
      ? { address: say(lang, 'Where should it go?', 'Où faut-il livrer ?') }
      : {}),
    ...(values.card.replace(/\s/g, '').length < 12
      ? { card: say(lang, 'A card number has 12 digits or more.', 'Un numéro de carte a au moins 12 chiffres.') }
      : {}),
  })
  const order = form<Order>({
    initial: { quantity: '1', name: '', address: '', card: '' },
    validate: problems,
    submit: async () => {
      await new Promise((resolve) => setTimeout(resolve, 800))
      placed(true)
    },
  })
  /** A step is valid when none of its fields has a problem. */
  const valid = (step: number) => () => {
    const found = problems(order.values())
    return (FIELDS[step] ?? []).every((key) => found[key] === undefined)
  }
  /** A step is in error when one of its fields shows an error. */
  const failing = (step: number) => () =>
    (FIELDS[step] ?? []).some((key) => order.field(key).touched() && order.field(key).error() !== null)

  const steps = [
    { title: say(lang, 'Cart', 'Panier'), description: say(lang, 'How many', 'Combien') },
    { title: say(lang, 'Shipping', 'Livraison'), description: say(lang, 'Where to', 'Où') },
    { title: say(lang, 'Payment', 'Paiement'), description: say(lang, 'How to pay', 'Comment payer') },
  ]
  const actions = (last: boolean): TemplateResult => html`<div class="flex justify-between gap-2 pt-2">
    ${StepperPrevious({ children: say(lang, 'Back', 'Retour') })}
    ${
      last
        ? SubmitButton({
            form: order,
            label: say(lang, 'Place order', 'Commander'),
            pendingLabel: say(lang, 'Placing…', 'Envoi…'),
          })
        : StepperNext({ children: say(lang, 'Continue', 'Continuer') })
    }
  </div>`

  return html`<div class="flex w-full max-w-lg flex-col gap-3">
    ${Form({
      form: order,
      children: Stepper({
        linear: true,
        label: say(lang, 'Order', 'Commande'),
        completedLabel: say(lang, 'Completed', 'Terminée'),
        errorLabel: say(lang, 'Error', 'Erreur'),
        announcement: (position, total, title) =>
          say(lang, `Step ${position} of ${total}: ${title}`, `Étape ${position} sur ${total} : ${title}`),
        onInvalidStep: (step) => {
          order.validate()
          for (const key of FIELDS[step] ?? []) order.field(key).markTouched()
        },
        children: () => html`
          ${steps.map((step, index) =>
            StepperItem({
              step: index + 1,
              valid: valid(index + 1),
              error: failing(index + 1),
              children: () => html`
                ${StepperTrigger({
                  children: html`${StepperIndicator()}${StepperTitle({ children: step.title })} ${StepperDescription({ children: step.description })}`,
                })}
                ${index < steps.length - 1 ? StepperSeparator() : null}
              `,
            }),
          )}
          ${StepperContent({
            step: 1,
            class: 'flex flex-col gap-4',
            children: html`<h3 class="font-semibold">${steps[0]?.title}</h3>
              ${TextField({
                bind: bind(order, 'quantity'),
                label: say(lang, 'Quantity', 'Quantité'),
                type: 'number',
              })}
              ${actions(false)}`,
          })}
          ${StepperContent({
            step: 2,
            class: 'flex flex-col gap-4',
            children: html`<h3 class="font-semibold">${steps[1]?.title}</h3>
              ${TextField({ bind: bind(order, 'name'), label: say(lang, 'Name', 'Nom'), autocomplete: 'name' })}
              ${TextField({
                bind: bind(order, 'address'),
                label: say(lang, 'Address', 'Adresse'),
                autocomplete: 'street-address',
              })}
              ${actions(false)}`,
          })}
          ${StepperContent({
            step: 3,
            class: 'flex flex-col gap-4',
            children: html`<h3 class="font-semibold">${steps[2]?.title}</h3>
              ${TextField({
                bind: bind(order, 'card'),
                label: say(lang, 'Card number', 'Numéro de carte'),
                autocomplete: 'cc-number',
                placeholder: '4242 4242 4242 4242',
              })}
              ${actions(true)}`,
          })}
        `,
      }),
    })}
    <p class="text-muted-foreground text-sm" role="status">${() =>
      placed() ? say(lang, 'Order placed. Thank you!', 'Commande passée. Merci !') : ''}</p>
  </div>`
}

export const STEPPER: Record<string, Demo> = {
  stepper,
}
