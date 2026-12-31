# CodeEditor

Un champ de texte pour du code, avec numéros de ligne et indentation : un script, un fichier de configuration, un gabarit. C'est un vrai `<textarea>` : un formulaire envoie son texte, l'annulation du navigateur fonctionne, et l'on peut écrire dans le champ avant que le script de la page ne s'exécute. Il n'y a pas de coloration syntaxique. Pour seulement montrer du code, voir [CodeBlock](/fr/nebula/components/code-block).

```sh
ream nebula:add code-editor
```

Molécule · `molecules/CodeEditor.ts` · aucune dépendance

## Utilisation

<Demo name="code-editor" />

```ts
import { CodeEditor } from '@c9up/nebula'

CodeEditor({
  name: 'script',
  label: 'Script de déploiement',
  defaultValue: '#!/bin/sh\nset -e\n',
})
```

Les lignes ne reviennent pas à la ligne : une longue ligne défile de côté, et une ligne de texte a donc toujours un seul numéro.

## Exemples

### Dans un formulaire

Avec un `name`, le formulaire envoie le texte. Une réinitialisation ramène `defaultValue`.

```ts
import { html } from '@c9up/aurora'

html`<form method="post">
  <label for="config">Configuration</label>
  ${CodeEditor({ id: 'config', name: 'config', defaultValue: 'port: 3000\n' })}
  <button type="submit">Enregistrer</button>
</form>`
```

### Contrôlé

```ts
import { signal } from '@c9up/aurora'

const source = signal('SELECT *\nFROM users;')

CodeEditor({
  label: 'Requête',
  value: source,
  onValueChange: (text) => source(text),
})
```

### Tabulations et largeur d'une indentation

Une indentation vaut deux espaces par défaut. `tabSize` change sa largeur, et `indentWith: 'tab'` écrit un caractère de tabulation, affiché sur une largeur de `tabSize`.

```ts
CodeEditor({ label: 'Makefile', indentWith: 'tab', tabSize: 4 })
```

### Hauteur

L'éditeur grandit avec son texte, de `min-h-32` à `max-h-96`, puis défile. `class` change ces bornes.

```ts
CodeEditor({ label: 'Gabarit', class: 'min-h-64 max-h-[70vh]' })
```

### Langue

Le seul texte que l'éditeur écrit lui-même est l'aide lue avec le champ.

```ts
CodeEditor({
  label: 'Script de déploiement',
  escapeHint: 'Tab indente. Appuyez sur Échap, puis Tab, pour quitter le champ.',
})
```

## API

### CodeEditor

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `value` | `Reactive<string>` | — | Le texte, contrôlé. |
| `defaultValue` | `string` | — | Le texte de départ, non contrôlé. |
| `onValueChange` | `(value: string) => void` | — | Le texte a changé. |
| `name` | `string` | — | Le nom du champ dans un formulaire. |
| `id` | `string` | — | L'`id` du champ, pour un `<label for>`. |
| `label` | `Reactive<string \| undefined>` | — | Le nom accessible du champ, quand aucun `<label for>` ne le nomme. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive le champ. |
| `readOnly` | `Reactive<boolean>` | `false` | Le texte se lit et se sélectionne, sans se modifier. |
| `invalid` | `Reactive<boolean>` | `false` | Signale le champ comme invalide. |
| `tabSize` | `number` | `2` | La largeur d'une indentation et d'un caractère de tabulation. |
| `indentWith` | `'spaces' \| 'tab'` | `'spaces'` | Ce qu'écrit une indentation. |
| `lineNumbers` | `boolean` | `true` | Montre les numéros de ligne. |
| `escapeHint` | `string` | `Tab indents. Press Escape, then Tab, to leave the field.` | Lu avec le champ. |
| `class` | `Reactive<string>` | — | Ajoutée aux classes de la racine. |

## Au doigt

Le champ est natif : le doigt le fait défiler, place le curseur et sélectionne comme dans tout champ de texte. Sur un écran tactile, le texte mesure 16 px, pour qu'iOS n'agrandisse pas la page à la prise de focus. L'éditeur demande de couper la majuscule automatique, la correction et la vérification orthographique. Le clavier d'un téléphone n'a pas de touche Tab : on y tape les espaces à la main, et Entrée reprend toujours l'indentation.

## Accessibilité

Le champ est un `<textarea>`, nommé par `label` ou par un `<label for>` : donnez l'un des deux. Les numéros de ligne sont cachés aux lecteurs d'écran. Le champ est décrit par `escapeHint`, qui dit comment le quitter.

| Touche | Action |
|---|---|
| <kbd>Tab</kbd> | Indente la ligne courante, ou toutes les lignes sélectionnées. |
| <kbd>Maj</kbd>+<kbd>Tab</kbd> | Leur retire une indentation. |
| <kbd>Entrée</kbd> | Ouvre une ligne avec la même indentation. |
| <kbd>Échap</kbd>, puis <kbd>Tab</kbd> ou <kbd>Maj</kbd>+<kbd>Tab</kbd> | Quitte le champ. |

- Après <kbd>Échap</kbd>, toute autre touche, ou la sortie du champ, rend l'indentation à <kbd>Tab</kbd>.
- Dans une boîte de dialogue, le premier <kbd>Échap</kbd> reste dans le champ. Le second ferme la boîte.
- Un éditeur en lecture seule ou désactivé ne prend jamais <kbd>Tab</kbd>.
- L'annulation du navigateur défait une indentation comme tout ce qui est tapé.
