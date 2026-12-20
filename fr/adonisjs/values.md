# Dates, montants et traductions

Ces paquets gèrent le temps, les nombres exacts et les messages en plusieurs
langues.

## chronos

**Complète Luxon** pour les dates. Chronos développe les règles de récurrence
(RRULE) dans un fuseau horaire, fait le calcul sur les dates, et connaît les jours
fériés.

Branchement, dans `providers/c9up_provider.ts` :

```ts
import * as chronos from '@c9up/chronos'

this.app.container.singleton('c9up.chronos', () => chronos)
```

Usage :

```ts
const { DateTime, expandRRule, isHoliday } = await app.container.make('c9up.chronos')

const weekly = expandRRule('2026-03-23T08:00:00Z', 'FREQ=WEEKLY;COUNT=3', {
  tzid: 'Europe/Paris',
})
// weekly contient 3 dates

DateTime.from('2026-01-31').plus(1, 'month').toISO()   // '2026-02-28T00:00:00.000Z'
const diff = DateTime.from('2026-06-05T14:30:00Z').diff('2026-01-01T00:00:00Z', 'hour')
diff.as('hour')   // 3734.5

isHoliday('2026-12-25', { country: 'FR' })   // true
```

## atom

**Aucun équivalent AdonisJS.** Atom fait du calcul décimal et monétaire exact, avec
un moteur natif. Utilisez-le là où les flottants binaires arrondiraient mal, par
exemple pour les prix.

Branchement, dans `providers/c9up_provider.ts` :

```ts
import * as atom from '@c9up/atom'

this.app.container.singleton('c9up.atom', () => atom)
```

Usage :

```ts
const { decimal, money, sum, isNativeAvailable } = await app.container.make('c9up.atom')

decimal('0.1').plus('0.2').toString()                    // '0.3'
sum(['19.99', '19.99', '19.99']).toString()              // '59.97'
money('10.00', 'USD').times('1.075').toString()          // '10.75 USD'
```

## rosetta

**Remplace @adonisjs/i18n.** Rosetta traduit les messages ICU par langue, avec les
règles de pluriel.

Branchement : `providers/c9up/rosetta_provider.ts`. Les messages et le formateur
ICU sont dans `config/c9up.ts` :

```ts
import { defineConfig as defineI18n, formatters } from '@c9up/rosetta'

i18n: defineI18n({
  defaultLocale: 'en',
  formatter: formatters.icu(),
  fallbackLocale: 'en',
  messages: {
    en: { 'messages.greeting': 'Hello {name}', 'messages.items': '{count, plural, one {# item} other {# items}}' },
    fr: { 'messages.greeting': 'Bonjour {name}' },
  },
}),
```

Usage, avec le `Rosetta` lié au conteneur :

```ts
import { Rosetta } from '@c9up/rosetta'

const i18n = await app.container.make(Rosetta)
i18n.locale('en').t('messages.greeting', { name: 'Ada' })   // 'Hello Ada'
i18n.locale('fr').t('messages.greeting', { name: 'Ada' })   // 'Bonjour Ada'
i18n.locale('en').t('messages.items', { count: 2 })         // '2 items'
i18n.locale('en').t('messages.items', { count: 1 })         // '1 item'
```

Les messages ci-dessus sont ceux du test. Une vraie app garde ses messages dans
la config ou dans les fichiers chargés avec rosetta.
