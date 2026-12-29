<script setup>


import { useRoute, useRouter } from 'vue-router'
import {useActivityStore} from "../store/offering.store.js";
import {useProviderStore} from "../store/provider.store.js";
import {computed, onMounted} from "vue";

const activitiesStore = useActivityStore();
const providerStore = useProviderStore();

onMounted( () => {
  activitiesStore.loadActivities();
  providerStore.loadProviders();
})
const route = useRoute()
const router = useRouter()

const id = route.params.id

const provider = computed(() => providerStore.providers.find( a => a.userId === Number(id) ));
const activity = computed(() => activitiesStore.activities.filter( a => a.userId === Number(id) ));

</script>


<template>
  <div class="d-flex flex-column flex-align-start">

    <div v-if="provider">
      <h1>{{ provider.name }}</h1>
      <div v-html="provider.presentation"></div>
    </div>

    <h2>Prestations proposées</h2>

    <p v-if="activity.length === 0">Ce prestataire ne propose aucune prestation pour le moment.</p>

    <div v-for="offering in activity" :key="offering.id" class="d-flex flex-column flex-align-start">
      <img class="align-self-center img-fluid" :src="'/public/images/' + offering.image">
      <h3>{{ offering.name }}</h3>
      <h3>{{ offering.description }}</h3>
      <router-link class="btn btn-info" :to='`/prestations/${offering.id}`'>Voir cette prestation</router-link>
    </div>

    <router-link class="btn btn-info" to="/prestations">retour</router-link>
  </div>
</template>

<style scoped>



img {
  max-height: 1000px;
}
</style>

