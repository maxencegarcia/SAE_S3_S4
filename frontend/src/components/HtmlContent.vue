<script setup>
import { computed } from 'vue'
import DOMPurify from 'dompurify'

const props = defineProps({ html: { type: String, default: '' } })
const cleanHtml = computed(() => DOMPurify.sanitize(props.html))
</script>

<template>
  <div class="html-content" v-html="cleanHtml"></div>
</template>

<style scoped>
.html-content :deep(img) {
  display: block;
  max-width: 100%;
  max-height: 400px;
  margin: 16px auto;
}
</style>