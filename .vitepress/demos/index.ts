/**
 * The demos the docs' nebula pages show, by the component's registry name.
 *
 * Each one builds what the page's usage shows, in the page's language, and
 * runs in its own iframe (theme/Demo.vue). A demo is real use, not a mount
 * check: what a reader would write, with a little data. They live in one file
 * per layer, merged here.
 */

import { AI_AGENT } from './ai-agent'
import { AI_CONVERSATION } from './ai-conversation'
import { AI_OUTPUT } from './ai-output'
import { AI_TOOLS } from './ai-tools'
import { ATOMS } from './atoms'
import { MOLECULES } from './molecules'
import { ORGANISMS } from './organisms'
import { OVERLAYS } from './overlays'
import { PRIMITIVES } from './primitives'
import type { Demo } from './shared'
import { TEMPLATES } from './templates'

export type { Demo, Lang } from './shared'

const DEMOS: Record<string, Demo> = {
  ...ATOMS,
  ...MOLECULES,
  ...ORGANISMS,
  ...OVERLAYS,
  ...PRIMITIVES,
  ...TEMPLATES,
  ...AI_CONVERSATION,
  ...AI_AGENT,
  ...AI_TOOLS,
  ...AI_OUTPUT,
}

/** The demo of that name, if there is one. */
export function demo(name: string): Demo | undefined {
  return Object.hasOwn(DEMOS, name) ? DEMOS[name] : undefined
}
