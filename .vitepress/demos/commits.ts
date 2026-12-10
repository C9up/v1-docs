/**
 * A made-up git history for the commit graph demos: the same every time, as
 * long as it is asked for.
 *
 * It is built the way a repository grows, oldest first: commits on main,
 * feature branches that start from main, take a few commits and are merged
 * back, at most three open at once. Then it is reversed, newest first, each
 * commit before its parents, as `git log` lists them.
 */

import type { CommitRef } from '@c9up/nebula'

export interface DemoCommit {
  id: string
  parents: string[]
  summary: string
  author: string
  date: Date
  refs: CommitRef[]
}

const SUMMARIES = [
  'Fix the focus ring on dialogs',
  'Add a loading state to buttons',
  'Update dependencies',
  'Split the router into modules',
  'Document the CLI flags',
  'Speed up the test suite',
  'Handle an empty search',
  'Rename the config keys',
  'Cache the registry lookups',
  'Tidy the changelog',
  'Guard against a missing locale',
  'Retry failed uploads once',
]

const TOPICS = ['search', 'billing', 'onboarding', 'dark-mode', 'export', 'audit-log']

const AUTHORS = ['Noor Haddad', 'Lucas Martin', 'Mei Tanaka', 'Sam Okafor', 'Inès Roux', 'Jonas Weber']

/** A small seeded generator: the same history on every load. */
function seeded(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** An id that looks like a hash: the index through a bijection of 32 bits. */
const hashOf = (index: number): string =>
  (Math.imul(index + 1, 2654435761) >>> 0).toString(16).padStart(8, '0')

interface Feature {
  name: string
  tip: string
  commits: number
}

/** `count` commits, newest first, the last one on 4 December 2026. */
export function commitHistory(count: number): DemoCommit[] {
  const random = seeded(7)
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)] as T
  const end = Date.UTC(2026, 11, 4, 17)
  const made: DemoCommit[] = []
  const onMain: string[] = []
  const features: Feature[] = []

  const commit = (parents: string[], summary: string): string => {
    const id = hashOf(made.length)
    made.push({
      id,
      parents,
      summary,
      author: pick(AUTHORS),
      date: new Date(end - (count - made.length) * 37 * 60_000),
      refs: [],
    })
    return id
  }

  while (made.length < count) {
    const main = onMain.at(-1)
    const roll = random()
    if (main === undefined) {
      onMain.push(commit([], 'Initial commit'))
    } else if (features.length < 3 && roll < 0.1) {
      features.push({ name: `feature/${pick(TOPICS)}-${made.length}`, tip: main, commits: 0 })
    } else if (features.length > 0 && roll < 0.5) {
      const feature = pick(features)
      feature.tip = commit([feature.tip], pick(SUMMARIES))
      feature.commits++
    } else if (features.length > 0 && roll < 0.6) {
      const index = Math.floor(random() * features.length)
      const feature = features[index] as Feature
      if (feature.commits > 0) {
        onMain.push(commit([main, feature.tip], `Merge branch '${feature.name}'`))
        features.splice(index, 1)
      }
    } else {
      onMain.push(commit([main], pick(SUMMARIES)))
    }
  }

  const byId = new Map(made.map((entry) => [entry.id, entry]))
  const refer = (id: string | undefined, ref: CommitRef): void => {
    if (id !== undefined) byId.get(id)?.refs.push(ref)
  }
  onMain.forEach((id, index) => {
    if (index > 0 && index % 400 === 0) refer(id, { kind: 'tag', name: `v1.${index / 400}.0` })
  })
  refer(onMain.at(-1), { kind: 'branch', name: 'main', head: true })
  refer(onMain.at(-3), { kind: 'remote', name: 'origin/main' })
  for (const feature of features) {
    if (feature.commits > 0) refer(feature.tip, { kind: 'branch', name: feature.name })
  }
  return made.reverse()
}
