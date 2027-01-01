<script setup>
import UserService from "../../services/user.service.js"
import { useOfferingStore } from "../../store/offering.store.js"
import { storeToRefs } from "pinia"
import {computed, onMounted, ref} from "vue";
import {offeringType} from "../../constants/data-constants.js";
import {isErrorResponse} from "../../utils/response.js";
import {localized} from "../../i18n/index.js";
import {useProviderStore} from "../../store/provider.store.js";
import {useNeedStore} from "../../store/need.store.js";


const offeringStore = useOfferingStore()
const { offerings } = storeToRefs(offeringStore)

const currentUser = ref(null)
const myOfferings = computed(() => offerings.value.filter(a => a.userId === currentUser.value?.id))

const providerStore = useProviderStore()
const needStore = useNeedStore()
const { needs } = storeToRefs(needStore)

const showNeeds = ref(false)
const selectedNeeds = ref([])
const myProvider = computed(() => providerStore.providers.find(p => p.userId === currentUser.value?.id))

function openNeeds() {
  selectedNeeds.value = [...(myProvider.value?.needIds ?? [])]
  showNeeds.value = true
}

async function saveNeeds() {
  if (await providerStore.modifyProviderNeeds(currentUser.value.id, [...selectedNeeds.value])) {
    await offeringStore.loadOfferings()
    showNeeds.value = false
  }
}

onMounted(async () => {
  const response = await UserService.getCurrentUser()
  currentUser.value = isErrorResponse(response) ? null : response.data
  await offeringStore.loadOfferings()
  await providerStore.loadProviders()
  await needStore.loadServices()
})

const offeringTypeHandled = {
  [offeringType.PHYSICAL_VISITS_COUNT] : true,
  [offeringType.COMMENTS] : true,
  [offeringType.TIMESLOT]: true
}

// Les services de créneaux ont une page dédiée ET des besoins logistiques à choisir
function hasNeeds(offering) {
  return offering.type === offeringType.TIMESLOT || !offeringTypeHandled[offering.type]
}

</script>
<template>
  <div class="d-flex flex-column gap-3 w-100">
    <h1>{{ $t('providerSpace.title') }}</h1>

    <button v-if="myProvider" type="button" class="btn btn-primary align-self-start" @click="openNeeds">
      Modifier mes besoins
    </button>

    <div v-if="showNeeds" class="overlay" @click.self="showNeeds = false">
      <div class="card p-3 popup" role="dialog" aria-modal="true">
        <h2>Mes besoins</h2>
        <label v-for="need in needs" :key="need.id" class="d-block mb-2">
          <input v-model="selectedNeeds" type="checkbox" :value="need.id">
          {{ need.nom }}
        </label>
        <small class="text-muted">Décocher un besoin le retire aussi de vos prestations.</small>
        <div class="d-flex justify-content-end gap-2 mt-3">
          <button type="button" class="btn btn-secondary" @click="showNeeds = false">Annuler</button>
          <button type="button" class="btn btn-primary" @click="saveNeeds">Enregistrer</button>
        </div>
      </div>
    </div>

    <p v-if="myOfferings.length === 0" class="text-muted fst-italic">
      {{ $t('providerSpace.empty') }}
    </p>

    <div v-else class="row g-4">
      <div v-for="offering in myOfferings" :key="offering.id" class="col-md-4">
        <div class="card">
          <img v-if="offering.image" class="card-img-top" :src="`/images/${offering.image}`" alt="">
          <div class="card-body">
            <h3>{{ localized(offering, 'name') }}</h3>
            <p v-if="offering.description">{{ localized(offering, 'description') }}</p>
            <router-link v-if="offeringTypeHandled[offering.type]" class="btn btn-info me-2"
                         :to="`/services/${offering.id}`">
              {{ $t('providerSpace.open') }}
            </router-link>
            <router-link v-if="hasNeeds(offering)" class="btn btn-secondary" :to="`/prestataire/prestation/${offering.id}`">
              {{ $t('providerSpace.seeNeeds') }}
            </router-link>
          </div>
        </div>
      </div>
    </div>
    <h1>Mes statistiques</h1>
    <router-link to="/prestataire/graph" class="btn btn-primary align-self-start">Acceder a mes statistiques</router-link>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 1050;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.popup {
  width: min(90vw, 420px);
}

img {
  height: 170px;
  object-fit: cover;
}
</style>