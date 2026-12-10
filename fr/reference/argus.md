# argus <Badge type="warning" text="payant" />

`@c9up/argus` : surveiller des pages web, des PDF et des formulaires PDF, et savoir ce qui y a changé. Le bruit d'une page est filtré, chaque changement est résumé par section et par champ de formulaire, et un événement `argus:change` part une fois par changement.

::: warning Paquet payant
Argus est un paquet payant et privé : son usage demande une licence, et il n'est jamais sur npm. Il fonctionne sur `@c9up/voyager`, payant et privé lui aussi, et ses workers voyager-service. La référence complète, chaque réglage avec sa valeur par défaut, se trouve dans le README du paquet, sur le [dépôt privé](https://github.com/C9up/argus#readme).
:::

## Ce qu'il fait

- **Sources.** Une URL chacune : une `page`, un `pdf` ou un `pdf_form`. Chacune a sa planification (une RRULE lue dans un fuseau horaire), sa zone de contenu, ses filtres de bruit et des étiquettes libres.
- **Vérifications par voyager.** Argus ne lit rien lui-même : chaque vérification est un `voyager.survey()`. La politesse (robots.txt, rythme par hôte) revient à voyager. Argus renvoie le dernier `ETag` et le dernier `Last-Modified` : une page inchangée ne coûte qu'un `304`.
- **Bruit filtré.** Un tampon « mis à jour le », une durée relative, un compteur, un bandeau de cookies ou un jeton de session n'est pas un changement. Un délai, un montant ou des horaires restent du contenu.
- **Formulaires PDF.** Une source `pdf_form` est aussi comparée sur ses champs, lus par `@c9up/vellum` : ajoutés, retirés, renommés, ou avec d'autres options.
- **Événements.** `argus:change` est livré au moins une fois à chaque abonné durable de l'emitter de ream. `argus:source_unhealthy` et `argus:source_recovered` suivent la santé d'une source.
- **Historique.** Instantanés, vérifications et changements à relire, avec des règles de rétention qui ne suppriment jamais un changement pas encore lu ni annoncé.
- **Tests.** `@c9up/argus/testing` fournit un argus complet aux versions scriptées, sans réseau ni worker.

## Installation

Argus et voyager s'installent depuis leurs dépôts privés, auxquels la licence donne accès en lecture, avec vos identifiants git. Chaque version est un tag `dist-v<version>` qui contient le paquet compilé :

```bash
pnpm add "github:C9up/voyager#dist-v0.1.0" "github:C9up/argus#dist-v0.1.0"
ream configure @c9up/voyager
ream configure @c9up/argus
ream migration:run
```

`ream configure @c9up/argus` enregistre le provider après celui de voyager, écrit `config/argus.ts` avec chaque valeur par défaut, et la migration des tables d'argus.

## Exemple

```ts
import argus from '@c9up/argus/services/main'
import emitter from '@c9up/ream/services/emitter'

await argus.addSource({
  id: 'ofas-cotisations',
  url: 'https://www.bsv.admin.ch/fr/cotisations-et-prestations',
  schedule: 'FREQ=DAILY;BYHOUR=6;BYMINUTE=0',
  tags: { owner: 'legal' },
})

emitter.subscribe('argus:change', 'notifier-juridique', async ({ sourceId, url, summary }) => {
  // summary.text.sectionsModified, summary.fields…
})
```

## Points d'entrée

| Import | Contenu |
|---|---|
| `@c9up/argus` | `Argus`, `defineConfig`, les stores, `VoyagerSurveyor`, `VellumFormReader`, les fonctions de comparaison, les types et `errors`. |
| `@c9up/argus/provider` | `ArgusProvider` (export par défaut). |
| `@c9up/argus/services/main` | L'`Argus` de l'application, une fois le provider démarré. |
| `@c9up/argus/configure` | `configure(codemods)`, lancé par `ream configure @c9up/argus`. |
| `@c9up/argus/testing` | `FakeArgus`, `page`, `pdf`, `field`, `notModified`, `blocked`, `failed`, `RecordingEmitter`. |
