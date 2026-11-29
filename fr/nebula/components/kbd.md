# Kbd

Une touche de clavier, rendue en ligne, dessinée comme un petit capuchon de touche. C'est un atome à part entière parce que les indications de raccourci apparaissent partout — infobulles, états vides, textes d'aide. Dans une [Command](/fr/nebula/components/command) ou un menu, l'indication alignée à droite au bout d'un élément est la partie `…Shortcut` de ce composant ; `Kbd` sert pour le reste.

```sh
ream nebula:add kbd
```

Atome · `atoms/Kbd.ts` · aucune dépendance

## Utilisation

<Demo name="kbd" />

```ts
import { html } from '@c9up/aurora'
import { Kbd, KbdGroup } from '@c9up/nebula'

html`<div class="flex flex-col items-center gap-4">
  ${KbdGroup({
    children: html`${Kbd({ children: '⌘' })}${Kbd({ children: '⇧' })}${Kbd({ children: '⌥' })}${Kbd({ children: '⌃' })}`,
  })}
  ${KbdGroup({ children: html`${Kbd({ children: 'Ctrl' })}<span>+</span>${Kbd({ children: 'B' })}` })}
</div>`
```

## Exemples

### Une combinaison

Un `Kbd` par touche, pour que chacune se lise comme son propre capuchon :

```ts
import { html } from '@c9up/aurora'
import { Kbd } from '@c9up/nebula'

html`Appuyez sur ${Kbd({ children: '⌘' })} ${Kbd({ children: 'K' })} pour chercher.`
```

### Dans une infobulle

Le déclencheur enveloppe un vrai contrôle, pour qu'un utilisateur du clavier atteigne aussi l'indication. Dans un `TooltipContent`, la touche prend les couleurs de l'infobulle :

```ts
import { html } from '@c9up/aurora'
import { Button, Kbd, Tooltip, TooltipContent, TooltipTrigger } from '@c9up/nebula'

Tooltip({
  children: () => html`
    ${TooltipTrigger({ children: Button({ children: 'Enregistrer' }) })}
    ${TooltipContent({ children: html`Enregistrer ${Kbd({ children: 'Ctrl' })} ${Kbd({ children: 'S' })}` })}
  `,
})
```

### Avec une icône

Une icône dans une touche fait 12 px, sauf si elle porte sa propre classe `size-*` :

```ts
import { ArrowRightIcon, Kbd } from '@c9up/nebula'

Kbd({ children: ArrowRightIcon() })
```

## API

### Kbd

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le nom ou le symbole de la touche. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la touche. |

### KbdGroup

Regroupe les touches d'un même raccourci, comme `Ctrl` `K`, avec un espacement régulier.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les touches `Kbd` du raccourci. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du groupe. |

## Accessibilité

Un `<kbd>` natif, lu comme le texte qu'il contient. `KbdGroup` est aussi un `<kbd>` : des touches imbriquées dans un `<kbd>` forment une seule combinaison. Un symbole comme `⌘` est lu par son nom, s'il l'est, et différemment d'un lecteur d'écran à l'autre ; quand le raccourci compte, la phrase qui l'entoure peut nommer la touche en toutes lettres. La touche ne capte pas le pointeur et ne peut pas être sélectionnée : un clic ou un glisser sur elle va à ce qui se trouve dessous.
