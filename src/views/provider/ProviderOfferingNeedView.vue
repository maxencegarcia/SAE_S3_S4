<script setup>
import {computed, onMounted} from "vue";
import {storeToRefs} from "pinia";
import {useRoute} from "vue-router";
import {useActivityStore} from "../../store/activity.store.js";
import {useNeedStore} from "../../store/need.store.js";

const route = useRoute()
const activityStore = useActivityStore()
const needsStore = useNeedStore()
const { activities } = storeToRefs(activityStore)
const { needs } = storeToRefs(needsStore)

onMounted(async () => {
  await activityStore.loadActivities()
  await needsStore.loadServices()
})

const id = Number(route.params.id)
const offering = computed(() => activities.value.find(a => a.id === id))

function isChecked(needId) {
  return offering.value?.needIds.includes(needId)
}

function toggleService(needId) {
  const currentIds = offering.value?.needIds ?? []
  const newIds = currentIds.includes(needId)
      ? currentIds.filter(id => id !== needId)   // so c deja coché on retire
      : [...currentIds, needId]                   // si aps en,cire coché on add
  activityStore.modifyOfferingNeeds(offering.value.id, newIds)
}
</script>

<template>
  <div v-if="offering" class="d-flex flex-column align-self-start w-100">
    <router-link to="/prestataire" class="btn btn-info align-self-start">retour</router-link>

    <h1>{{ offering.name }}</h1>
    <p>{{ offering.description }}</p>

    <h2>Besoins</h2>
    <ul class="needs-liste">
      <li v-for="need in needs" :key="need.id" class="service-item">
        <label>
          <input
              type="checkbox"
              :checked="isChecked(need.id)"
              @change="toggleService(need.id)"
          >
          {{ need.nom }}
        </label>
      </li>
    </ul>
  </div>

  <p v-else class="text-muted fst-italic">Prestation introuvable.</p>
</template>

<style scoped>
.needs-liste {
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

