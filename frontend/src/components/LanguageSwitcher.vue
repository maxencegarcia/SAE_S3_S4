<script setup>
import { locales, setLocale } from '../i18n/index.js'
</script>

<template>
  <div class="language-switcher" role="group" :aria-label="$t('nav.language')">
    <button v-for="locale in locales" :key="locale" type="button" :lang="locale"
            :class="{ active: $i18n.locale === locale }" :aria-pressed="$i18n.locale === locale"
            @click="setLocale(locale)">
      {{ locale.toUpperCase() }}
    </button>
  </div>
</template>

<style scoped>
.language-switcher {
  display: inline-flex;
  border: 1px solid #534ab7;
  border-radius: 999px;
  overflow: hidden;
}

button {
  border: none;
  padding: 0.45rem 0.8rem;
  background: #ffffff;
  color: #534ab7;
  font-weight: 600;
}

button.active {
  background: #534ab7;
  color: #ffffff;
}
</style>
