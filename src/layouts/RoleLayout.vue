<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Defaultlayout from './Defaultlayout.vue'
import ConnectedUserLayout from './ConnectedUserLayout.vue'


const route = useRoute()

const layout = computed(() => {
  route.fullPath // force recalcul

  const user = JSON.parse(localStorage.getItem('user') || 'null')

  if (user?.role === 'user') {
    return ConnectedUserLayout
  }
  return Defaultlayout
})
</script>

<template>
  <component :is="layout" />
</template>