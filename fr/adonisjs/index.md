# Paquets Ream dans une app AdonisJS

Chaque paquet `@c9up` publié peut être installé dans une application AdonisJS v7
et utilisé depuis son conteneur. Cette section dit lesquels fonctionnent, quelle
partie d'AdonisJS chacun remplace ou complète, et comment le brancher.

Les affirmations viennent d'une application de test, pas de la lecture des
paquets. C'est une app AdonisJS v7 installée depuis npm. Pour chaque paquet, elle
a un test qui s'en sert pour une tâche réelle, via le conteneur AdonisJS, un
provider de l'app, ou une route HTTP. Un paquet n'est marqué comme fonctionnel
que si son test passe.

- [Installation et branchement](/fr/adonisjs/setup) : installer les paquets et les brancher une fois
- [HTTP et temps réel](/fr/adonisjs/http) : rune, flare, comet, relay, aurora, photon, ephemeris
- [Sécurité et identité](/fr/adonisjs/security) : sigil, warden, blackhole, visa, transit
- [Données](/fr/adonisjs/data) : atlas, eon, quasar, station
- [Fichiers et modèles](/fr/adonisjs/files) : archive, prism, vellum, inker
- [Tâches, cache et notifications](/fr/adonisjs/jobs) : bay, echo, eclipse, rover, nova, goldstone
- [Journaux, métriques et terminal](/fr/adonisjs/observability) : spectrum, parsec, lumen
- [Dates, montants et traductions](/fr/adonisjs/values) : chronos, atom, rosetta
- [Autres services](/fr/adonisjs/services) : polaris, robledo, neutrino

Si vous migrez une application entière, lisez d'abord le
[guide de migration](/fr/start/migrating-from-adonisjs). La
[liste des différences](/fr/start/coming-from-adonisjs) nomme ce que Ream répond
autrement qu'AdonisJS, et cela vaut que vous utilisiez un paquet ou tous.

## État des 45 paquets publiés

Trente-cinq paquets fonctionnent dans l'app de test. Dix ne sont pas des
bibliothèques AdonisJS, donc ils ne sont pas branchés ici.

Aucun paquet n'échoue dans l'app de test. Si l'un échoue, il reçoit un bug dans
son propre projet, et cette section le dit avant que quiconque l'utilise.

| Paquet | Version | Fonctionne | Remplace ou complète dans AdonisJS | Page |
|---|---|---|---|---|
| rune | 0.2.7 | oui | remplace VineJS (validation) | [HTTP](/fr/adonisjs/http#rune) |
| chronos | 0.1.19 | oui | complète Luxon (dates) | [Valeurs](/fr/adonisjs/values#chronos) |
| atom | 0.1.19 | oui | aucun (décimaux et montants exacts) | [Valeurs](/fr/adonisjs/values#atom) |
| flare | 0.1.1 | oui | complète les exceptions du cœur | [HTTP](/fr/adonisjs/http#flare) |
| lumen | 0.1.4 | oui | complète l'UI terminal d'Ace (cliui) | [Observabilité](/fr/adonisjs/observability#lumen) |
| ephemeris | 0.1.5 | oui | aucun (graphes JSON-LD) | [HTTP](/fr/adonisjs/http#ephemeris) |
| comet | 0.1.7 | oui | aucun (le plus proche : le client typé Tuyau) | [HTTP](/fr/adonisjs/http#comet) |
| atlas | 0.3.28 | oui | alternative à Lucid (ORM) | [Données](/fr/adonisjs/data#atlas) |
| sigil | 0.1.22 | oui | remplace @adonisjs/hash | [Sécurité](/fr/adonisjs/security#sigil) |
| echo | 0.2.7 | oui | remplace @adonisjs/cache | [Tâches](/fr/adonisjs/jobs#echo) |
| bay | 0.2.9 | oui | remplace @adonisjs/queue | [Tâches](/fr/adonisjs/jobs#bay) |
| eclipse | 0.1.8 | oui | remplace @adonisjs/lock | [Tâches](/fr/adonisjs/jobs#eclipse) |
| spectrum | 0.1.22 | oui | remplace @adonisjs/logger (pino) | [Observabilité](/fr/adonisjs/observability#spectrum) |
| rover | 0.1.25 | oui | remplace @adonisjs/mail | [Tâches](/fr/adonisjs/jobs#rover) |
| rosetta | 0.3.13 | oui | remplace @adonisjs/i18n | [Valeurs](/fr/adonisjs/values#rosetta) |
| inker | 0.1.26 | oui | remplace les modèles Edge | [Fichiers](/fr/adonisjs/files#inker) |
| archive | 0.1.23 | oui | remplace @adonisjs/drive | [Fichiers](/fr/adonisjs/files#archive) |
| prism | 0.1.9 | oui | aucun (traitement d'images) | [Fichiers](/fr/adonisjs/files#prism) |
| vellum | 0.1.11 | oui | aucun (PDF) | [Fichiers](/fr/adonisjs/files#vellum) |
| parsec | 0.1.7 | oui | complète le module OpenTelemetry (métriques) | [Observabilité](/fr/adonisjs/observability#parsec) |
| warden | 0.2.9 | oui | garde JWT ; le middleware d'auth AdonisJS reste | [Sécurité](/fr/adonisjs/security#warden) |
| blackhole | 0.1.32 | oui | limiteur de débit, à côté de @adonisjs/limiter | [Sécurité](/fr/adonisjs/security#blackhole) |
| visa | 0.1.6 | oui | aucun (serveur d'autorisation OAuth) | [Sécurité](/fr/adonisjs/security#visa) |
| nova | 0.1.25 | oui | aucun (Web Push) | [Tâches](/fr/adonisjs/jobs#nova) |
| neutrino | 0.1.1 | oui | aucun (protobuf et gRPC) | [Autres](/fr/adonisjs/services#neutrino) |
| transit | 0.1.9 | oui | remplace @adonisjs/ally (client OAuth) | [Sécurité](/fr/adonisjs/security#transit) |
| polaris | 0.1.2 | oui | aucun (passerelle LLM) | [Autres](/fr/adonisjs/services#polaris) |
| aurora | 0.1.57 | oui | complète Edge et Inertia (rendu serveur) | [HTTP](/fr/adonisjs/http#aurora) |
| relay | 0.1.30 | oui | handlers Hub ; pas de route SSE montée | [HTTP](/fr/adonisjs/http#relay) |
| quasar | 0.2.6 | oui | remplace @adonisjs/redis (pub/sub) | [Données](/fr/adonisjs/data#quasar) |
| goldstone | 0.1.2 | oui | aucun (courrier entrant) | [Tâches](/fr/adonisjs/jobs#goldstone) |
| robledo | 0.1.3 | oui | aucun (mises à jour à distance) | [Autres](/fr/adonisjs/services#robledo) |
| station | 0.1.19 | oui | aucun (ressources d'administration d'une entité) | [Données](/fr/adonisjs/data#station) |
| photon | 0.1.29 | oui | complète @adonisjs/inertia (objet de page) | [HTTP](/fr/adonisjs/http#photon) |
| eon | 0.2.17 | oui | aucun (séries temporelles) | [Données](/fr/adonisjs/data#eon) |

Ne sont pas des bibliothèques AdonisJS, donc non listés comme fonctionnels :
`ream` (le framework lui-même), `ream-cli` et `ream-mcp` (outils de
développement), `helix` et `helix-plugin-ream` (lanceur de tests), `nebula`
(composants navigateur pour aurora), et `orbit`, `orbit-camera`,
`orbit-clipboard` et `orbit-secure-store` (mobile uniquement).

## Ce que veut dire « fonctionne »

Un paquet fonctionne quand son code côté serveur tourne dans une app AdonisJS et
y fait une tâche réelle, vérifiée par un test. Certaines pages vont plus loin :

- Plusieurs paquets n'ont été testés qu'en services. Leurs middlewares ou leurs
  routes visent le contexte de requête de Ream lui-même : ils n'ont pas été
  montés sur le routeur AdonisJS. Les pages le disent.
- Certains paquets ont besoin d'un serveur à part. Les pages eon et quasar disent
  lequel ; le test le lance dans un conteneur.
- Les tests ne sortent pas sur le réseau. Quand un paquet parle à un service
  externe (un service de push, un fournisseur OAuth, un LLM), le test utilise un
  client injecté ou un faux fournisseur.
