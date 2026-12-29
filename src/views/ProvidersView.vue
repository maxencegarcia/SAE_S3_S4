<script setup>
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useProviderStore } from '../store/provider.store.js'
import {useRoute, useRouter} from "vue-router";

const route = useRoute()
const router = useRouter()

const providerStore = useProviderStore()
const { providers } = storeToRefs(providerStore)

onMounted(async () => {
  await providerStore.loadProviders()
})
</script>

<template>
  <div class="d-flex flex-column align-self-start w-100">
    <h1>Prestataires</h1>

    <p v-if="!providers.length" class="text-muted fst-italic">Aucun prestataire pour le moment.</p>

    <ul class="providers-container">
      <li v-for="provider in providers" :key="provider.userId" class="provider-card bg-light">
        <div class="d-flex flex-column">
          <h3>{{ provider.name }} </h3>
          <div v-html="provider.presentation"></div>
          <router-link class="btn btn-info" :to="`/prestations/prestataire/${provider.userId}`">Acceder a ce prestataire</router-link>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.providers-container {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.provider-card {
  display: flex;
  gap: 16px;
  align-items: center;
  border: 1px solid gray;
  border-radius: 10px;
  padding: 10px;
}
</style>

