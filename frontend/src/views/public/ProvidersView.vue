<script setup>
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useProviderStore } from '../../store/provider.store.js'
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
  <div class="d-flex flex-column gap-3 w-100">
    <h1>Prestataires</h1>

    <p v-if="!providers.length" class="text-muted fst-italic">Aucun prestataire pour le moment.</p>

    <div v-else class="row g-4">
      <div v-for="provider in providers" :key="provider.userId" class="col-md-4">
        <div class="card">
          <img v-if="provider.image" class="card-img-top" :src="`/images/${provider.image}`" alt="">
          <div class="card-body">
            <h3>{{ provider.name }}</h3>
            <div v-html="provider.presentation"></div>
            <router-link class="btn btn-info" :to="`/prestations/prestataire/${provider.userId}`">
              Voir sa page
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
img {
  height: 170px;
  object-fit: cover;
}
</style>