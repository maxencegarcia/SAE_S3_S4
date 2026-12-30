<script setup>
// mail to display
defineProps({ mail: Object })
</script>

<template>
  <div class="mail-preview">
    <p class="text-muted">Aperçu du mail envoyé (simulation locale) à {{ mail.to }}</p>
    <pre>{{ mail.subject }}

{{ mail.body }}</pre>
  </div>
</template>

<style scoped>
.mail-preview {
  width: 100%;
  max-width: 720px;
  text-align: left;
}

pre {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  white-space: pre-wrap;
}
</style>