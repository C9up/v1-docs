# Dates, money and translations

These packages handle time, exact numbers and messages in several languages.

## chronos

**Complements Luxon** for dates. Chronos expands recurrence rules (RRULE) in a
time zone, does date arithmetic, and knows public holidays.

Wiring, in `providers/c9up_provider.ts`:

```ts
import * as chronos from '@c9up/chronos'

this.app.container.singleton('c9up.chronos', () => chronos)
```

Usage:

```ts
const { DateTime, expandRRule, isHoliday } = await app.container.make('c9up.chronos')

const weekly = expandRRule('2026-03-23T08:00:00Z', 'FREQ=WEEKLY;COUNT=3', {
  tzid: 'Europe/Paris',
})
// weekly has 3 dates

DateTime.from('2026-01-31').plus(1, 'month').toISO()   // '2026-02-28T00:00:00.000Z'
const diff = DateTime.from('2026-06-05T14:30:00Z').diff('2026-01-01T00:00:00Z', 'hour')
diff.as('hour')   // 3734.5

isHoliday('2026-12-25', { country: 'FR' })   // true
```

## atom

**No AdonisJS counterpart.** Atom does exact decimal and money arithmetic, with
a native engine. Use it where binary floats would round wrong, such as prices.

Wiring, in `providers/c9up_provider.ts`:

```ts
import * as atom from '@c9up/atom'

this.app.container.singleton('c9up.atom', () => atom)
```

Usage:

```ts
const { decimal, money, sum, isNativeAvailable } = await app.container.make('c9up.atom')

decimal('0.1').plus('0.2').toString()                    // '0.3'
sum(['19.99', '19.99', '19.99']).toString()              // '59.97'
money('10.00', 'USD').times('1.075').toString()          // '10.75 USD'
```

## rosetta

**Replaces @adonisjs/i18n.** Rosetta translates ICU messages per locale, with
plural rules.

Wiring: `providers/c9up/rosetta_provider.ts`. The messages and the ICU formatter
are in `config/c9up.ts`:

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

Usage, through the `Rosetta` bound in the container:

```ts
import { Rosetta } from '@c9up/rosetta'

const i18n = await app.container.make(Rosetta)
i18n.locale('en').t('messages.greeting', { name: 'Ada' })   // 'Hello Ada'
i18n.locale('fr').t('messages.greeting', { name: 'Ada' })   // 'Bonjour Ada'
i18n.locale('en').t('messages.items', { count: 2 })         // '2 items'
i18n.locale('en').t('messages.items', { count: 1 })         // '1 item'
```

The messages above are the test's own. A real app keeps its messages in the
config or in the files it loads with rosetta.
