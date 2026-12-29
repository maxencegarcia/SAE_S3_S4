<script setup>

import {ref, watch} from "vue"
const props = defineProps({providerId : {type : Number, required : true}});
import PhysicalVisitService from "../services/physical-visit.service.js";
import {isErrorResponse} from "../utils/response.js";

const physicalVisits = ref([])
const error = ref(null);

watch(() => props.providerId, async function(newValue) {
  const response = await PhysicalVisitService.getPhysicalVisits(newValue);
  if (isErrorResponse(response)) {
    error.value = response.data;
    physicalVisits.value=[];
    return;
  }

  physicalVisits.value = response.data;

}, {immediate : true})

</script>

<template>
  <div class="d-flex flex-column gap-3 w-100 align-self-start">
    <h2>Visites au stand</h2>

    <p v-if="error" class="text-danger">{{ error }}</p>

    <p v-else-if="!physicalVisits.length" class="text-muted fst-italic">Aucune visite enregistrée.</p>

    <table v-else class="table table-sm">
      <thead>
      <tr>
        <th>Date</th>
        <th>Visiteurs</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="visit in physicalVisits" :key="visit.id">
        <td>{{ visit.visitedAt }}</td>
        <td>{{ visit.number }}</td>
      </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.visits {
  width: 100%;
  max-width: 600px;
  margin: 2rem auto;
  text-align: left;
}

.visits table {
  width: 100%;
}

.visits td:last-child,
.visits th:last-child {
  text-align: right;
}
</style>