# Vue 3

Use a computed value so the banner updates when the input text changes. This works during server rendering too.

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { block } from '@blcklab/sumijs/fonts/block'
import { renderText } from '@blcklab/sumijs/text'

const props = defineProps<{ text: string }>()

const html = computed(() =>
  renderText(props.text, {
    font: block,
    style: { gradient: ['#6366f1', '#ec4899'] },
  }).toHTML({ includePre: false }),
)
</script>

<template>
  <pre :aria-label="text" v-html="html" />
</template>
```

Pass SumiJS's HTML directly to `v-html`. Keep other user-provided markup out of that string. Use the same text, options, and package version on the server and client.

For images, call the [browser decoder](image-rendering.md#browser) after the component mounts and show an error if loading fails.
