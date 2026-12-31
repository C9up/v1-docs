/** The demos of nebula's DataTable beyond the basics: groups, pinning, facets, server mode. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import { DataTable } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

interface Task {
  id: string
  title: string
  status: 'todo' | 'in progress' | 'done' | 'canceled'
  priority: 'low' | 'medium' | 'high'
  estimate: number
  owner: string
}

const STATUS_FR: Record<Task['status'], string> = {
  todo: 'À faire',
  'in progress': 'En cours',
  done: 'Terminé',
  canceled: 'Annulé',
}
const PRIORITY_FR: Record<Task['priority'], string> = { low: 'Basse', medium: 'Moyenne', high: 'Haute' }

function makeTasks(count: number): Task[] {
  const statuses: Task['status'][] = ['todo', 'in progress', 'done', 'done', 'canceled']
  const priorities: Task['priority'][] = ['low', 'medium', 'high']
  const owners = ['Ada', 'Grace', 'Alan', 'Edsger', 'Barbara']
  return Array.from({ length: count }, (_, index) => ({
    id: `TASK-${String(index + 1000)}`,
    title: `Task number ${index + 1}`,
    status: statuses[(index * 7) % statuses.length] ?? 'todo',
    priority: priorities[(index * 5) % priorities.length] ?? 'low',
    estimate: ((index * 13) % 16) + 1,
    owner: owners[index % owners.length] ?? 'Ada',
  }))
}

const label = (lang: Lang, task: Task['status'] | Task['priority']): string =>
  lang === 'fr' ? (STATUS_FR[task as Task['status']] ?? PRIORITY_FR[task as Task['priority']] ?? task) : task

function groups(lang: Lang): TemplateResult {
  const tasks = makeTasks(8)
  return DataTable<Task>({
    class: 'w-full',
    virtual: false,
    rows: tasks,
    rowKey: (task) => task.id,
    columns: [
      { key: 'id', header: 'ID', class: 'font-mono text-xs', sortable: false },
      { key: 'title', header: say(lang, 'Title', 'Titre'), group: say(lang, 'Task', 'Tâche') },
      { key: 'owner', header: say(lang, 'Owner', 'Responsable'), group: say(lang, 'Task', 'Tâche') },
      {
        key: 'status',
        header: say(lang, 'Status', 'Statut'),
        group: [say(lang, 'Progress', 'Avancement'), say(lang, 'State', 'État')],
        cell: (task) => label(lang, task.status),
      },
      {
        key: 'priority',
        header: say(lang, 'Priority', 'Priorité'),
        group: [say(lang, 'Progress', 'Avancement'), say(lang, 'State', 'État')],
        cell: (task) => label(lang, task.priority),
      },
      {
        key: 'estimate',
        header: say(lang, 'Hours', 'Heures'),
        group: say(lang, 'Progress', 'Avancement'),
        class: 'text-right',
      },
    ],
  })
}

function pinning(lang: Lang): TemplateResult {
  const tasks = makeTasks(40)
  const wide = 'min-w-44'
  return html`<div class="w-full max-w-xl">${DataTable<Task>({
    class: 'w-full',
    rows: tasks,
    rowKey: (task) => task.id,
    selectable: true,
    selectAllLabel: say(lang, 'Select all', 'Tout sélectionner'),
    selectRowLabel: (task) => say(lang, `Select ${task.id}`, `Sélectionner ${task.id}`),
    scrollClass: 'max-h-72',
    labels: {
      pinLeft: say(lang, 'Pin left', 'Épingler à gauche'),
      pinRight: say(lang, 'Pin right', 'Épingler à droite'),
      unpin: say(lang, 'Unpin', 'Désépingler'),
      columnMenu: say(lang, 'Column options:', 'Options de la colonne :'),
    },
    columns: [
      { key: 'id', header: 'ID', class: `${wide} font-mono text-xs`, pin: 'left', pinnable: true, menuLabel: 'ID' },
      { key: 'title', header: say(lang, 'Title', 'Titre'), class: wide, pinnable: true, menuLabel: say(lang, 'Title', 'Titre') },
      { key: 'owner', header: say(lang, 'Owner', 'Responsable'), class: wide, pinnable: true, menuLabel: say(lang, 'Owner', 'Responsable') },
      { key: 'status', header: say(lang, 'Status', 'Statut'), class: wide, cell: (task) => label(lang, task.status) },
      { key: 'estimate', header: say(lang, 'Hours', 'Heures'), class: `${wide} text-right`, pin: 'right', pinnable: true, menuLabel: say(lang, 'Hours', 'Heures') },
    ],
  })}</div>`
}

function facets(lang: Lang): TemplateResult {
  const tasks = makeTasks(60)
  return DataTable<Task>({
    class: 'w-full',
    rows: tasks,
    rowKey: (task) => task.id,
    pageSize: 6,
    pagination: 'simple',
    filterPlaceholder: say(lang, 'Filter tasks...', 'Filtrer les tâches...'),
    filterMatch: (task, query) => task.title.toLowerCase().includes(query) || task.id.toLowerCase().includes(query),
    labels: {
      clearFilters: say(lang, 'Clear filters', 'Effacer les filtres'),
      reset: say(lang, 'Reset', 'Réinitialiser'),
      selected: (count) => say(lang, `${count} selected`, `${count} sélectionnés`),
    },
    paginationLabels: {
      previous: say(lang, 'Previous', 'Précédent'),
      next: say(lang, 'Next', 'Suivant'),
    },
    columns: [
      { key: 'id', header: 'ID', class: 'w-28 font-mono text-xs', sortable: false },
      { key: 'title', header: say(lang, 'Title', 'Titre') },
      {
        key: 'status',
        header: say(lang, 'Status', 'Statut'),
        class: 'w-32',
        cell: (task) => label(lang, task.status),
        facet: {
          title: say(lang, 'Status', 'Statut'),
          options: (['todo', 'in progress', 'done', 'canceled'] as const).map((value) => ({ value, label: label(lang, value) })),
        },
      },
      {
        key: 'priority',
        header: say(lang, 'Priority', 'Priorité'),
        class: 'w-28',
        cell: (task) => label(lang, task.priority),
        facet: {
          title: say(lang, 'Priority', 'Priorité'),
          options: (['low', 'medium', 'high'] as const).map((value) => ({ value, label: label(lang, value) })),
        },
      },
    ],
  })
}

/** A pretend server: sorts, filters and slices a list after a short wait. */
function server(lang: Lang): TemplateResult {
  const everything = makeTasks(237)
  const pageSize = 8
  const rows = signal<readonly Task[]>([])
  const count = signal(0)
  const loading = signal(true)
  const page = signal(1)
  const calls = signal(0)
  const statusCounts = signal<Record<string, number>>({})

  function load(state: { sorting: { key: string; direction: 'asc' | 'desc' } | null; filters: { query: string; facets: Readonly<Record<string, readonly string[]>> }; page: number }): void {
    loading(true)
    calls(calls() + 1)
    setTimeout(() => {
      const needle = state.filters.query.trim().toLowerCase()
      let found = everything.filter((task) => needle === '' || task.title.toLowerCase().includes(needle))
      // Counted over the text filter, before the status facet narrows the rows.
      const counts: Record<string, number> = {}
      for (const task of found) counts[task.status] = (counts[task.status] ?? 0) + 1
      statusCounts(counts)
      for (const [key, values] of Object.entries(state.filters.facets)) {
        if (values.length === 0) continue
        found = found.filter((task) => values.includes(String(Reflect.get(task, key))))
      }
      const sort = state.sorting
      if (sort !== null) {
        const direction = sort.direction === 'asc' ? 1 : -1
        found = [...found].sort((a, b) => {
          const left = Reflect.get(a, sort.key)
          const right = Reflect.get(b, sort.key)
          return (typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right))) * direction
        })
      }
      count(found.length)
      page(state.page)
      rows(found.slice((state.page - 1) * pageSize, state.page * pageSize))
      loading(false)
    }, 500)
  }
  load({ sorting: null, filters: { query: '', facets: {} }, page: 1 })

  return html`<div class="flex w-full flex-col gap-2">
    ${DataTable<Task>({
      class: 'w-full',
      rows,
      rowKey: (task) => task.id,
      pageSize,
      pagination: 'simple',
      manualSorting: true,
      manualFiltering: true,
      manualPagination: true,
      rowCount: count,
      loading,
      page,
      onStateChange: load,
      filterPlaceholder: say(lang, 'Filter tasks...', 'Filtrer les tâches...'),
      labels: {
        clearFilters: say(lang, 'Clear filters', 'Effacer les filtres'),
        reset: say(lang, 'Reset', 'Réinitialiser'),
        selected: (selected) => say(lang, `${selected} selected`, `${selected} sélectionnés`),
      },
      paginationLabels: {
        previous: say(lang, 'Previous', 'Précédent'),
        next: say(lang, 'Next', 'Suivant'),
      },
      columns: [
        { key: 'id', header: 'ID', class: 'w-28 font-mono text-xs', sortable: false },
        { key: 'title', header: say(lang, 'Title', 'Titre') },
        {
          key: 'status',
          header: say(lang, 'Status', 'Statut'),
          class: 'w-32',
          cell: (task) => label(lang, task.status),
          facet: {
            title: say(lang, 'Status', 'Statut'),
            options: (['todo', 'in progress', 'done', 'canceled'] as const).map((value) => ({ value, label: label(lang, value) })),
            counts: statusCounts,
          },
        },
        { key: 'estimate', header: say(lang, 'Hours', 'Heures'), class: 'w-24 text-right' },
      ],
    })}
    <p class="text-sm text-muted-foreground">${() =>
      say(lang, `${calls()} request(s) to the pretend server.`, `${calls()} requête(s) au faux serveur.`)}</p>
  </div>`
}

export const DATA_TABLE: Record<string, Demo> = {
  'data-table-groups': groups,
  'data-table-pinning': pinning,
  'data-table-facets': facets,
  'data-table-server': server,
}
