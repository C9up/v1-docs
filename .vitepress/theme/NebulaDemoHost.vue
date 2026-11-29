<script setup lang="ts">
/**
 * The inside of a demo's iframe (`/nebula-demo?name=…&lang=…`): mounts the
 * named demo with aurora, and tells the page around it how tall it is.
 *
 * The stylesheet is imported here, lazily, so it reaches this document only:
 * the docs' own pages never load it. It is not the package's nebula.css but
 * nebula-demo.css, built by the same entry over nebula's sources AND the
 * demos (`npm run demo-css`), because a demo's own layout classes (`h-72`,
 * `w-48`…) are ones nebula never uses and the prebuilt sheet lacks.
 */
import { onMounted, ref } from 'vue'

const root = ref<HTMLElement>()
const unknown = ref('')

onMounted(async () => {
  const params = new URLSearchParams(window.location.search)
  const name = params.get('name') ?? ''
  const lang = params.get('lang') === 'fr' ? 'fr' : 'en'
  document.documentElement.lang = lang

  window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin || event.source !== window.parent) return
    const data: unknown = event.data
    if (typeof data !== 'object' || data === null) return
    if (Reflect.get(data, 'type') !== 'nebula-demo:theme') return
    document.documentElement.classList.toggle('dark', Reflect.get(data, 'dark') === true)
  })

  const [, { render }, { demo }] = await Promise.all([
    import('./nebula-demo.css'),
    import('@c9up/aurora'),
    import('../demos/index'),
  ])
  const build = demo(name)
  const host = root.value
  if (build === undefined || host === undefined) {
    unknown.value = name
    return
  }
  render(build(lang), host)

  const report = (): void =>
    window.parent.postMessage(
      { type: 'nebula-demo:height', height: document.documentElement.scrollHeight },
      window.location.origin,
    )
  new ResizeObserver(report).observe(document.body)
  report()
})
</script>

<template>
  <main ref="root" class="text-foreground flex min-h-24 flex-wrap items-start gap-4 p-6" />
  <p v-if="unknown" class="p-6">No demo named “{{ unknown }}”.</p>
</template>
