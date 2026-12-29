<script setup>
import UserService from "../../services/user.service.js"
import { useOfferingStore } from "../../store/offering.store.js"
import { storeToRefs } from "pinia"
import {computed, onMounted, ref} from "vue";
import {offeringType} from "../../constants/data-constants.js";
import {isErrorResponse} from "../../utils/response.js";


const activityStore = useOfferingStore()
const { offerings } = storeToRefs(activityStore)

const currentUser = ref(null)
const myOfferings = computed(() => offerings.value.filter(a => a.userId === currentUser.value?.id))

onMounted(async () => {
  const response = await UserService.getCurrentUser()
  currentUser.value = isErrorResponse(response) ? null : response.data
  await activityStore.loadOfferings()
})

const offeringTypeRouteMap = {
  [offeringType.PHYSICAL_VISITS_COUNT] : 'physical-visits'
}

</script>
<template>
  <div class="d-flex flex-column align-self-start w-100">
    <h1>Mes services</h1>

    <p v-if="myOfferings.length === 0" class="text-muted fst-italic">
      Vous n'offrez aucun service pour le moment.
    </p>

    <ul v-else class="offerings-liste">
      <li v-for="offering in myOfferings" :key="offering.id" class="offering-carte">
        <router-link v-if="offeringTypeRouteMap[offering.type]"
                     :to="{ name: offeringTypeRouteMap[offering.type], params: { providerId: offering.userId } }"
                     class="offering-link">
          <h3>{{ offering.name }}</h3>
          <p>{{ offering.description }}</p>
        </router-link>

        <router-link v-else :to="`/prestataire/prestation/${offering.id}`" class="offering-link">
          <h3>{{ offering.name }}</h3>
          <p>{{ offering.description }}</p>
        </router-link>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.offerings-liste {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.offering-carte {
  border: 1px solid gray;
  border-radius: 10px;
  padding: 10px;
}

.offering-link {
  text-decoration: none;
  color: inherit;
  display: block;
}
</style>