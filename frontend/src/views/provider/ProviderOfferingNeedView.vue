<script setup>
import {computed, onMounted} from "vue";
import {storeToRefs} from "pinia";
import {useRoute} from "vue-router";
import {useOfferingStore} from "../../store/offering.store.js";
import {useNeedStore} from "../../store/need.store.js";
import {localized} from "../../i18n/index.js";

const route = useRoute()
const offeringStore = useOfferingStore()
const needsStore = useNeedStore()
const { offerings } = storeToRefs(offeringStore)
const { needs } = storeToRefs(needsStore)

onMounted(async () => {
  await offeringStore.loadOfferings()
  await needsStore.loadServices()
})

const id = Number(route.params.id)
const offering = computed(() => offerings.value.find(a => a.id === id))

function isChecked(needId) {
  return offering.value?.needIds.includes(needId)
}

function toggleService(needId) {
  const currentIds = offering.value?.needIds ?? []
  const newIds = currentIds.includes(needId)
      ? currentIds.filter(id => id !== needId)   // so c deja coché on retire
      : [...currentIds, needId]                   // si aps en,cire coché on add
  offeringStore.modifyOfferingNeeds(offering.value.id, newIds)
}
</script>

<template>
  <div v-if="offering" class="d-flex flex-column align-self-start w-100">
    <router-link to="/prestataire" class="btn btn-info align-self-start">{{ $t('common.back') }}</router-link>

    <h1>{{ localized(offering, 'name') }}</h1>
    <p>{{ localized(offering, 'description') }}</p>

    <h2>{{ $t('providerSpace.needs') }}</h2>
    <ul class="needs-liste">
      <li v-for="need in needs" :key="need.id" class="service-item">
        <label>
          <input
              type="checkbox"
              :checked="isChecked(need.id)"
              @change="toggleService(need.id)"
          >
          {{ localized(need, 'name') }}
        </label>
      </li>
    </ul>
  </div>

  <p v-else class="text-muted fst-italic">{{ $t('providerSpace.notFound') }}</p>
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

