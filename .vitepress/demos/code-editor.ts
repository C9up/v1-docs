/** The demo of nebula's CodeEditor: a short deploy script, its lines numbered. */

import type { TemplateResult } from '@c9up/aurora'
import { CodeEditor } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function codeEditor(lang: Lang): TemplateResult {
  return CodeEditor({
    label: say(lang, 'Deploy script', 'Script de déploiement'),
    defaultValue: [
      '#!/bin/sh',
      'set -e',
      '',
      say(lang, '# Build, then copy each file', '# Construire, puis copier chaque fichier'),
      'pnpm build',
      'for file in dist/*; do',
      '  echo "$file"',
      '  scp "$file" deploy@example.org:/srv/app/',
      'done',
    ].join('\n'),
    escapeHint:
      lang === 'fr'
        ? 'Tab indente. Appuyez sur Échap, puis Tab, pour quitter le champ.'
        : undefined,
    class: 'max-w-md',
  })
}

export const CODE_EDITOR: Record<string, Demo> = {
  'code-editor': codeEditor,
}
