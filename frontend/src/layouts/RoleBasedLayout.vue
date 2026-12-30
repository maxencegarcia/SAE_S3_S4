<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import UserService from '../services/user.service.js'
import { isErrorResponse } from '../utils/response.js'
import { userRoles } from '../constants/data-constants.js'
import Defaultlayout from './Defaultlayout.vue'
import ConnectedUserLayout from './ConnectedUserLayout.vue'
import ProviderLayout from './ProviderLayout.vue'
import OrganizerLayout from './OrganizerLayout.vue'

const route = useRoute()
const user = ref(null)

const layouts = {
  [userRoles.USER]: ConnectedUserLayout,
  [userRoles.PROVIDER]: ProviderLayout,
  [userRoles.ORGANIZER]: OrganizerLayout,
}

watch(() => route.fullPath, async () => {
  const response = await UserService.getCurrentUser()
  user.value = isErrorResponse(response) ? null : response.data
}, { immediate: true })

const layout = computed(() => layouts[user.value?.role] ?? Defaultlayout)
</script>

<template>
  <component :is="layout" />
</template>

