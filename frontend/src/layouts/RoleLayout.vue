<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Defaultlayout from './Defaultlayout.vue'
import ConnectedUserLayout from './ConnectedUserLayout.vue'
import { userRoles } from '../constants/data-constants.js'


const route = useRoute()

const layout = computed(() => {
  route.fullPath // force recalcul

  const user = JSON.parse(localStorage.getItem('user') || 'null')

  if (user?.role === userRoles.USER) {
    return ConnectedUserLayout
  }
  return Defaultlayout
})
</script>

<template>
  <component :is="layout" />
</template>

