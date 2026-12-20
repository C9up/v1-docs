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
import { AI_MESSAGE_TOOLS } from './ai-message-tools'
import { AI_OUTPUT } from './ai-output'
import { AI_PANELS } from './ai-panels'
import { AI_TOOLS } from './ai-tools'
import { AI_WORKFLOW } from './ai-workflow'
import { ATOMS } from './atoms'
import { COLOR_PICKER } from './color-picker'
import { DATE_TIME_PICKER } from './date-time-picker'
import { FILE_DROPZONE } from './file-dropzone'
import { MOLECULES } from './molecules'
import { NUMBER_FIELD } from './number-field'
import { ORGANISMS } from './organisms'
import { OVERLAYS } from './overlays'
import { PRIMITIVES } from './primitives'
import { RATING } from './rating'
import type { Demo } from './shared'
import { STEPPER } from './stepper'
import { TAGS_INPUT } from './tags-input'
import { TEMPLATES } from './templates'
import { TIME_FIELD } from './time-field'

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
  ...AI_MESSAGE_TOOLS,
  ...AI_PANELS,
  ...AI_WORKFLOW,
  ...COLOR_PICKER,
  ...DATE_TIME_PICKER,
  ...FILE_DROPZONE,
  ...NUMBER_FIELD,
  ...RATING,
  ...STEPPER,
  ...TAGS_INPUT,
  ...TIME_FIELD,
}

/** The demo of that name, if there is one. */
export function demo(name: string): Demo | undefined {
  return Object.hasOwn(DEMOS, name) ? DEMOS[name] : undefined
}
