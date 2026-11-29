<script setup lang="ts">
/**
 * A nebula component running, in an iframe.
 *
 * An iframe rather than the page itself: nebula.css carries Tailwind's
 * preflight and nebula's tokens, which would restyle the docs around the demo,
 * and an overlay (a dialog, a select's list) mounts on the document's body,
 * which in the page would be the docs' body. In its own document, a demo gets
 * neither problem.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData, withBase } from 'vitepress'

const props = defineProps<{
  /** The demo's name in `.vitepress/demos`: the component's registry name. */
  name: string
  /** The least height, in pixels: room for an overlay the content does not take. */
  minHeight?: number
}>()

const { lang, isDark } = useData()
const frame = ref<HTMLIFrameElement>()
const height = ref(props.minHeight ?? 96)

const src = computed(
  () =>
    `${withBase('/nebula-demo')}?name=${encodeURIComponent(props.name)}&lang=${lang.value === 'fr' ? 'fr' : 'en'}`,
)

/** The demo reports its height; nothing else it says is listened to. */
function onMessage(event: MessageEvent): void {
  if (event.origin !== window.location.origin) return
  if (event.source !== frame.value?.contentWindow) return
  const data: unknown = event.data
  if (typeof data !== 'object' || data === null) return
  if (Reflect.get(data, 'type') !== 'nebula-demo:height') return
  const reported = Reflect.get(data, 'height')
  if (typeof reported !== 'number' || !Number.isFinite(reported)) return
  height.value = Math.min(Math.max(Math.ceil(reported), props.minHeight ?? 0), 1600)
}

function sendTheme(): void {
  frame.value?.contentWindow?.postMessage(
    { type: 'nebula-demo:theme', dark: isDark.value },
    window.location.origin,
  )
}

onMounted(() => window.addEventListener('message', onMessage))
onBeforeUnmount(() => window.removeEventListener('message', onMessage))
watch(isDark, sendTheme)
</script>

<template>
  <div class="nebula-demo-frame">
    <iframe
      ref="frame"
      :src="src"
      :title="`${name} demo`"
      :style="{ height: `${height}px` }"
      loading="lazy"
      @load="sendTheme"
    />
  </div>
</template>

<style scoped>
.nebula-demo-frame {
  margin: 16px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
}

iframe {
  display: block;
  width: 100%;
  border: 0;
  background: transparent;
}
</style>
