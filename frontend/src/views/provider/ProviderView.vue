<script setup>
import UserService from "../../services/user.service.js"
import { useOfferingStore } from "../../store/offering.store.js"
import { storeToRefs } from "pinia"
import {computed, onMounted, ref} from "vue";
import {offeringType} from "../../constants/data-constants.js";
import {isErrorResponse} from "../../utils/response.js";


const offeringStore = useOfferingStore()
const { offerings } = storeToRefs(offeringStore)

const currentUser = ref(null)
const myOfferings = computed(() => offerings.value.filter(a => a.userId === currentUser.value?.id))

onMounted(async () => {
  const response = await UserService.getCurrentUser()
  currentUser.value = isErrorResponse(response) ? null : response.data
  await offeringStore.loadOfferings()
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
    <h1>Mes services</h1>

    <p v-if="myOfferings.length === 0" class="text-muted fst-italic">
      Vous ne proposez aucun service pour le moment.
    </p>

    <div v-else class="row g-4">
      <div v-for="offering in myOfferings" :key="offering.id" class="col-md-4">
        <div class="card">
          <img v-if="offering.image" class="card-img-top" :src="`/images/${offering.image}`" alt="">
          <div class="card-body">
            <h3>{{ offering.name }}</h3>
            <p v-if="offering.description">{{ offering.description }}</p>
            <router-link v-if="offeringTypeHandled[offering.type]" class="btn btn-info me-2"
                         :to="`/services/${offering.id}`">
              Ouvrir
            </router-link>
            <router-link v-if="hasNeeds(offering)" class="btn btn-secondary" :to="`/prestataire/prestation/${offering.id}`">
              Voir les besoins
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

