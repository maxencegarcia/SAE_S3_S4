<script setup>

import {ref, watch} from "vue"
const props = defineProps({providerId : {type : Number, required : true}});
import PhysicalVisitService from "../services/physical-visit.service.js";
import {isErrorResponse} from "../utils/response.js";
import UserService from "../services/user.service.js";
import {userRoles} from "../constants/data-constants.js";
import {formatDate, formatDateTime} from "../utils/date.js";

const physicalVisits = ref([])
const loadError = ref(null);
const createError = ref(null);
const canAdd = ref(false)
const visitNumber = ref(1);

async function computeCanAdd() {
  const response = await UserService.getCurrentUser();
  if (isErrorResponse(response)) {
    canAdd.value = false;
    return;
  }

  const user = response.data;
  if (user.id !== props.providerId || user.role !== userRoles.PROVIDER) {
    canAdd.value=false;
    return;
  }

  canAdd.value=true;
}

async function loadPhysicalVisits() {
  const response = await PhysicalVisitService.getPhysicalVisits(props.providerId);
  if (isErrorResponse(response)) {
    loadError.value = response.data;
    physicalVisits.value=[];
    return;
  }

  physicalVisits.value = response.data;
  loadError.value=null;
}

watch(() => props.providerId, async function() {
  await loadPhysicalVisits();
  await computeCanAdd();
}, {immediate : true})

async function callAddVisits(number) {
  number = Number(number);
  if (!Number.isInteger(number) || number<=0) {
    createError.value = "Vous devez saisir un nombre supérieur à 0";
    return;
  }

  const response = await PhysicalVisitService.createPhysicalVisit(number);
  if (isErrorResponse(response)) {
    createError.value=response.data;
    return;
  }

  createError.value=null;
  await loadPhysicalVisits();
}

</script>

<template>
  <div class="d-flex flex-column gap-3 w-100 align-self-start">
    <h2>Visites au stand</h2>

    <form v-if="canAdd && !loadError" class="d-flex flex-column gap-2"
          @submit.prevent="callAddVisits(visitNumber)">
      <div class="d-flex gap-2 align-items-center">
        <label for="visit-number">Nombre de visiteurs</label>
        <input id="visit-number" v-model.number="visitNumber" type="number" min="1" step="1"
               class="form-control w-auto">
        <button type="submit" class="btn btn-info">Ajouter</button>
      </div>
      <p v-if="createError" class="text-danger mb-0">{{ createError }}</p>
    </form>

    <p v-if="loadError" class="text-danger">{{ loadError }}</p>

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
        <td>{{ formatDateTime(visit.visitedAt) || "Erreur de conversion de date"}}</td>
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