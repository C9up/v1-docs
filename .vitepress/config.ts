import { fileURLToPath } from 'node:url'
import { defineConfig, type HeadConfig } from 'vitepress'
import { nav_en, nav_fr, sidebar_en, sidebar_fr } from './sidebar'

// Nebula's components by layer, as the registry files them. Each one has a
// page at /<lang>/nebula/components/<name>; the title is the export's name.
const nebulaLayers = {
  atoms: ['AccessibleIcon', 'AspectRatio', 'Avatar', 'Badge', 'Button', 'Checkbox', 'Direction', 'Image', 'Input', 'Kbd', 'Label', 'Marker', 'NativeSelect', 'PasswordStrength', 'Progress', 'RefBadge', 'ScrollArea', 'Separator', 'Skeleton', 'Slider', 'Spinner', 'Switch', 'Textarea', 'Toggle', 'VisuallyHidden'],
  molecules: ['Accordion', 'Alert', 'Attachment', 'Bento', 'Breadcrumb', 'Bubble', 'ButtonGroup', 'Card', 'CodeBlock', 'CodeEditor', 'Collapsible', 'CommitGraphCell', 'Empty', 'Field', 'InputGroup', 'InputOTP', 'Item', 'Markdown', 'Message', 'NumberField', 'Pagination', 'PasswordInput', 'Picture', 'PieceMap', 'QrCode', 'RadioGroup', 'Rating', 'Resizable', 'Stepper', 'Table', 'Tabs', 'TimeField', 'Timeline', 'ToggleGroup', 'Toolbar', 'Trace', 'Typography'],
  organisms: ['Agenda', 'AlertDialog', 'Calendar', 'Carousel', 'Chart', 'ColorPicker', 'Combobox', 'Command', 'CommandDialog', 'CommitGraph', 'ContextMenu', 'DataTable', 'DatePicker', 'DateRangePicker', 'DateTimePicker', 'Dialog', 'DiffView', 'Drawer', 'DropdownMenu', 'FileDropzone', 'Form', 'HoverCard', 'ImageView', 'Kanban', 'LogView', 'MapView', 'Menubar', 'MessageScroller', 'NavigationMenu', 'PdfView', 'Popover', 'Questionnaire', 'QuoteSelection', 'Select', 'Sheet', 'Sidebar', 'Sonner', 'Sortable', 'TabBar', 'TagsInput', 'Toast', 'Tooltip', 'Tree', 'VirtualGrid'],
  templates: ['AppShell', 'AuthLayout', 'SettingsLayout'],
  ai: ['Artifact', 'Canvas', 'ChainOfThought', 'Chat', 'Checkpoint', 'Confirmation', 'Context', 'Conversation', 'FileTree', 'GeneratedImage', 'InlineCitation', 'MessageActions', 'MessageBranch', 'MessageQueue', 'ModelSelector', 'Node', 'OpenInChat', 'Plan', 'PromptInput', 'PromptInputCommands', 'Queue', 'Reasoning', 'Shimmer', 'Sources', 'StackTrace', 'Subagent', 'Suggestion', 'Task', 'Terminal', 'TestResults', 'Tool', 'WebPreview'],
} as const

/** `InputOTP` → `input-otp`, `DataTable` → `data-table`: the registry's names. */
const registryName = (title: string): string =>
  title.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()

function nebulaSidebar(lang: 'en' | 'fr') {
  const t = lang === 'en'
    ? { guide: 'Nebula', overview: 'Overview', installation: 'Installation', source: 'Owning the source', composition: 'Composition and reactivity', virtualization: 'Virtualization', languages: 'Languages and direction', scope: 'Narrower than shadcn', atoms: 'Atoms', molecules: 'Molecules', organisms: 'Organisms', templates: 'Templates', ai: 'AI Elements' }
    : { guide: 'Nebula', overview: "Vue d'ensemble", installation: 'Installation', source: 'Posséder la source', composition: 'Composition et réactivité', virtualization: 'Virtualisation', languages: 'Langues et sens de lecture', scope: 'Plus étroit que shadcn', atoms: 'Atomes', molecules: 'Molécules', organisms: 'Organismes', templates: 'Templates', ai: 'AI Elements' }
  const base = `/${lang}/nebula`
  return [
    {
      text: t.guide,
      items: [
        { text: t.overview, link: `${base}/` },
        { text: t.installation, link: `${base}/installation` },
        { text: t.source, link: `${base}/owning-the-source` },
        { text: t.composition, link: `${base}/composition` },
        { text: t.virtualization, link: `${base}/virtualization` },
        { text: t.languages, link: `${base}/languages` },
        { text: t.scope, link: `${base}/scope` },
      ],
    },
    ...(Object.keys(nebulaLayers) as (keyof typeof nebulaLayers)[]).map((layer) => ({
      text: t[layer],
      collapsed: true,
      items: nebulaLayers[layer].map((title) => ({
        text: title,
        link: `${base}/components/${registryName(title)}`,
      })),
    })),
  ]
}

// The mobile section: the guides, then one group per package (its overview and
// its API reference). An orbit-<capability> package joins the list once it ships.
const mobilePackages = ['orbit', 'orbit-camera', 'orbit-clipboard', 'orbit-secure-store'] as const

function mobileSidebar(lang: 'en' | 'fr') {
  const t = lang === 'en'
    ? { guide: 'Guide', introduction: 'Introduction', styles: 'Styles and screens', server: 'Server-driven pages', gestures: 'Gestures and motion', device: 'Device APIs', building: 'Building the app', overview: 'Overview', api: 'API reference', updates: 'Over-the-air updates', updatesAnchor: 'over-the-air-updates' }
    : { guide: 'Guide', introduction: 'Introduction', styles: 'Styles et écrans', server: 'Pages pilotées par le serveur', gestures: 'Gestes et mouvement', device: "API de l'appareil", building: "Construire l'app", overview: "Vue d'ensemble", api: "Référence de l'API", updates: 'Mises à jour à distance', updatesAnchor: 'mises-a-jour-a-distance' }
  const base = `/${lang}/mobile`
  return [
    {
      text: t.guide,
      items: [
        { text: t.introduction, link: `${base}/` },
        { text: t.styles, link: `${base}/styles-and-screens` },
        { text: t.server, link: `${base}/server-driven` },
        { text: t.gestures, link: `${base}/gestures-and-motion` },
        { text: t.device, link: `${base}/device-apis` },
        { text: t.building, link: `${base}/building` },
      ],
    },
    ...mobilePackages.map((name) => ({
      text: name,
      items: [
        { text: t.overview, link: `${base}/${name}/` },
        { text: t.api, link: `${base}/${name}/api` },
      ],
    })),
    {
      text: 'robledo',
      items: [
        { text: t.updates, link: `${base}/building#${t.updatesAnchor}` },
        { text: t.api, link: `/${lang}/reference/robledo` },
      ],
    },
  ]
}

export default defineConfig({
  title: 'Ream',
  description: 'Rust Engine, Agnostic Modules',
  // The host serves /en/x for x.html and answers /en/x.html with a redirect:
  // links, and the sitemap, use the form it serves.
  cleanUrls: true,
  // The repository's own README is not a page of the site.
  srcExclude: ['README.md'],
  // /sitemap.xml, every page of both languages; robots.txt points at it. The
  // page inside the demos' iframes is not one.
  sitemap: {
    hostname: 'https://reamjs.com',
    transformItems: (items) => items.filter((item) => !item.url.startsWith('nebula-demo')),
  },
  // The demos run nebula and aurora from the workspace's sources: one aurora
  // for both, since its signals and its context are module state.
  vite: {
    resolve: {
      alias: [
        { find: /^@c9up\/nebula$/, replacement: fileURLToPath(new URL('../../packages/nebula/src/index.ts', import.meta.url)) },
        { find: /^@c9up\/aurora$/, replacement: fileURLToPath(new URL('../../packages/aurora/src/index.ts', import.meta.url)) },
      ],
    },
    server: { fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] } },
  },
  head: [
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: '48x48' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
    ['link', { rel: 'manifest', href: '/site.webmanifest' }],
    ['meta', { name: 'theme-color', content: '#0c121e' }],
  ],

  // What a link to the docs shows when it is shared (Slack, Discord, X,
  // LinkedIn…): the page's own title and description, and the card image of
  // its language. Crawlers need absolute URLs, so they name the public domain.
  transformHead({ pageData, title, description }): HeadConfig[] {
    const site = 'https://reamjs.com'
    const lang = pageData.relativePath.startsWith('fr/') ? 'fr' : 'en'
    const path = `/${pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}`
    return [
      ['meta', { property: 'og:type', content: 'website' }],
      ['meta', { property: 'og:site_name', content: 'REAM' }],
      ['meta', { property: 'og:locale', content: lang === 'fr' ? 'fr_FR' : 'en_US' }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: `${site}${path}` }],
      ['meta', { property: 'og:image', content: `${site}/images/og-${lang}.jpg` }],
      ['meta', { property: 'og:image:width', content: '1200' }],
      ['meta', { property: 'og:image:height', content: '630' }],
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ]
  },

  // Inline code containing Vue-mustache syntax (`{{ … }}`) — common in the
  // inker / blackhole template docs — must not be compiled as a Vue
  // interpolation. VitePress applies `v-pre` to code BLOCKS but not to inline
  // code, so a valid-JS mustache (e.g. `{{ csrfField() }}`) silently compiles
  // and then throws at SSR render. Escape the braces in the rendered <code>
  // output: it displays literally and Vue never sees a `{{`.
  markdown: {
    // Fences Shiki has no grammar under these names: inker templates are Edge
    // syntax, `.env` files are dotenv. Otherwise they fall back to plain text.
    languageAlias: { inker: 'edge', env: 'dotenv' },
    config(md) {
      const prev = md.renderer.rules.code_inline
      md.renderer.rules.code_inline = (tokens, idx, options, env, self) => {
        const rendered = prev
          ? prev(tokens, idx, options, env, self)
          : `<code${self.renderAttrs(tokens[idx])}>${md.utils.escapeHtml(
              tokens[idx].content,
            )}</code>`
        return rendered
          .replace(/\{\{/g, '&#123;&#123;')
          .replace(/\}\}/g, '&#125;&#125;')
      }
    },
  },

  locales: {
    en: {
      label: 'English',
      lang: 'en',
      description: 'Rust Engine, Agnostic Modules. The comfort of a full-stack framework, the power of Rust, the freedom to choose.',
      link: '/en/',
      themeConfig: {
        nav: nav_en,
        sidebar: { ...sidebar_en, '/en/nebula/': nebulaSidebar('en'), '/en/mobile/': mobileSidebar('en') },
      },
    },
    fr: {
      label: 'Français',
      lang: 'fr',
      description: "Rust Engine, Agnostic Modules. Le confort d'un framework complet, la puissance de Rust, la liberté de choisir.",
      link: '/fr/',
      themeConfig: {
        // The default theme's own labels, which stay English unless translated.
        outline: { label: 'Sur cette page' },
        docFooter: { prev: 'Page précédente', next: 'Page suivante' },
        sidebarMenuLabel: 'Menu',
        returnToTopLabel: 'Retour en haut',
        langMenuLabel: 'Changer de langue',
        darkModeSwitchLabel: 'Apparence',
        lightModeSwitchTitle: 'Passer au thème clair',
        darkModeSwitchTitle: 'Passer au thème sombre',
        skipToContentLabel: 'Aller au contenu',
        notFound: {
          title: 'PAGE INTROUVABLE',
          quote: "Cette page n'existe pas, ou plus.",
          linkLabel: "Aller à l'accueil",
          linkText: "Retour à l'accueil",
          link: '/fr/',
        },
        nav: nav_fr,
        sidebar: { ...sidebar_fr, '/fr/nebula/': nebulaSidebar('fr'), '/fr/mobile/': mobileSidebar('fr') },
      },
    },
  },

  themeConfig: {
    logo: { light: '/logo-light.svg', dark: '/logo-dark.svg', alt: '' },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/C9up/ream-dev' },
    ],
    // VitePress's built-in index: no service, built with the site.
    search: {
      provider: 'local',
      options: {
        locales: {
          fr: {
            translations: {
              button: { buttonText: 'Rechercher', buttonAriaLabel: 'Rechercher' },
              modal: {
                displayDetails: 'Afficher la liste détaillée',
                resetButtonTitle: 'Effacer la recherche',
                backButtonTitle: 'Fermer la recherche',
                noResultsText: 'Aucun résultat pour',
                footer: {
                  selectText: 'pour choisir',
                  selectKeyAriaLabel: 'Entrée',
                  navigateText: 'pour naviguer',
                  navigateUpKeyAriaLabel: 'Flèche haut',
                  navigateDownKeyAriaLabel: 'Flèche bas',
                  closeText: 'pour fermer',
                  closeKeyAriaLabel: 'Échap',
                },
              },
            },
          },
        },
      },
    },
  },
})
