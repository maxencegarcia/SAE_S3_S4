<script setup>
import UserService from "../../services/user.service.js"
import { useActivityStore } from "../../store/offering.store.js"
import { storeToRefs } from "pinia"
import {computed, onMounted, ref} from "vue";
import {offeringType} from "../../constants/data-constants.js";
import {isErrorResponse} from "../../utils/response.js";


const activityStore = useActivityStore()
const { activities } = storeToRefs(activityStore)

const currentUser = ref(null)
const myOfferings = computed(() => activities.value.filter(a => a.userId === currentUser.value?.id))

onMounted(async () => {
  const response = await UserService.getCurrentUser()
  currentUser.value = isErrorResponse(response) ? null : response.data
  await activityStore.loadActivities()
})

const offeringTypeHandled = {
  [offeringType.PHYSICAL_VISITS_COUNT] : true,
  [offeringType.COMMENTS] : true
}

</script>
<template>
  <div class="d-flex flex-column align-self-start w-100">
    <h1>Mes prestations</h1>

    <p v-if="myOfferings.length === 0" class="text-muted fst-italic">
      Vous ne proposez aucune prestation pour le moment.
    </p>

    <ul v-else class="offerings-liste">
      <li v-for="offering in myOfferings" :key="offering.id" class="offering-carte">
        <router-link v-if="offeringTypeHandled[offering.type]"
                     :to="{ name: 'offering', params: { offeringId: offering.id } }"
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

