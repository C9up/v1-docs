/** The demo of nebula's Kanban: a board of tasks whose cards move by hand and stay moved. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import { Kanban, type KanbanCard, type KanbanChange, type KanbanColumn, type KanbanLabels } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

const LABELS_FR: Partial<KanbanLabels> = {
  keyboardHint: 'Les flèches vont de carte en carte. Entrée ouvre une carte, Espace la prend.',
  grabbed: '{title} pris. Les flèches le déplacent, Entrée le pose, Échap le remet.',
  moved: '{title} : {column}, {position} sur {count}.',
  movedColumn: '{title} : {column}.',
  dropped: '{title} déplacé vers {column}.',
  cancelled: '{title} remis en place.',
  empty: 'Aucune carte',
  move: 'Déplacer {title}',
  moveTo: 'Déplacer vers',
}

const columnsOf = (lang: Lang): KanbanColumn[] => [
  { key: 'todo', label: say(lang, 'To do', 'À faire'), tone: 'default' },
  { key: 'doing', label: say(lang, 'Doing', 'En cours'), tone: 'primary' },
  { key: 'done', label: say(lang, 'Done', 'Terminé'), tone: 'success' },
]

const cardsOf = (lang: Lang): KanbanCard[] => [
  {
    key: 'c1',
    column: 'todo',
    title: say(lang, 'Onboarding emails', 'E-mails d’accueil'),
    detail: say(lang, 'Three drafts', 'Trois brouillons'),
  },
  {
    key: 'c2',
    column: 'todo',
    title: say(lang, 'Pricing page copy', 'Textes de la page tarifs'),
    detail: say(lang, 'Waiting for the figures', 'En attente des chiffres'),
  },
  {
    key: 'c3',
    column: 'doing',
    title: say(lang, 'Blog migration', 'Migration du blog'),
    detail: say(lang, '2 of 5 posts moved', '2 articles sur 5 transférés'),
  },
  { key: 'c4', column: 'doing', title: say(lang, 'Image audit', 'Audit des images') },
  {
    key: 'c5',
    column: 'done',
    title: say(lang, 'Staging server', 'Serveur de test'),
    detail: say(lang, 'Running since Monday', 'En marche depuis lundi'),
  },
  {
    key: 'c6',
    column: 'done',
    title: say(lang, 'Launch review, 14 Nov.', 'Revue de lancement, 14 nov.'),
    movable: false,
  },
]

/** The cards once `change` is applied: the card leaves its place and lands before the one it was given. */
const withMove = (cards: readonly KanbanCard[], change: KanbanChange): KanbanCard[] => {
  const rest = cards.filter((card) => card.key !== change.card.key)
  const found = change.before === null ? -1 : rest.findIndex((card) => card.key === change.before)
  const at = found === -1 ? rest.length : found
  return [...rest.slice(0, at), { ...change.card, column: change.column }, ...rest.slice(at)]
}

function kanban(lang: Lang): TemplateResult {
  const cards = signal<readonly KanbanCard[]>(cardsOf(lang))
  return html`<div class="w-full">${Kanban({
    label: say(lang, 'Website tasks', 'Tâches du site'),
    columns: columnsOf(lang),
    cards,
    onMove: (change) => cards(withMove(cards(), change)),
    labels: lang === 'fr' ? LABELS_FR : undefined,
  })}</div>`
}

export const KANBAN: Record<string, Demo> = {
  kanban,
}
