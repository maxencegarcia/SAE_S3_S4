<script setup>
import {computed, onMounted} from "vue";
import {storeToRefs} from "pinia";
import {useRoute} from "vue-router";
import {useActivityStore} from "../../store/activity.store.js";
import {useServiceStore} from "../../store/services.store.js";

const route = useRoute()
const activityStore = useActivityStore()
const serviceStore = useServiceStore()
const { activities } = storeToRefs(activityStore)
const { services } = storeToRefs(serviceStore)

onMounted(async () => {
  await activityStore.loadActivities()
  await serviceStore.loadServices()
})

const id = Number(route.params.id)
const offering = computed(() => activities.value.find(a => a.id === id))

function isChecked(serviceId) {
  return offering.value?.serviceIds.includes(serviceId)
}

function toggleService(serviceId) {
  const currentIds = offering.value?.serviceIds ?? []
  const newIds = currentIds.includes(serviceId)
      ? currentIds.filter(id => id !== serviceId)   // so c deja coché on retire
      : [...currentIds, serviceId]                   // si aps en,cire coché on add
  activityStore.modifyOfferingServices(offering.value.id, newIds)
}
</script>

<template>
  <div v-if="offering" class="d-flex flex-column align-self-start w-100">
    <router-link to="/prestataire" class="btn btn-info align-self-start">retour</router-link>

    <h1>{{ offering.name }}</h1>
    <p>{{ offering.description }}</p>

    <h2>Services</h2>
    <ul class="services-liste">
      <li v-for="service in services" :key="service.id" class="service-item">
        <label>
          <input
              type="checkbox"
              :checked="isChecked(service.id)"
              @change="toggleService(service.id)"
          >
          {{ service.nom }}
        </label>
      </li>
    </ul>
  </div>

  <p v-else class="text-muted fst-italic">Prestation introuvable.</p>
</template>

<style scoped>
.services-liste {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.service-item {
  border: 1px solid gray;
  border-radius: 8px;
  padding: 8px 12px;
}
</style>