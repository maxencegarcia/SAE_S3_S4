<script setup>

import {useRoute} from "vue-router";
import {onMounted, ref} from "vue";
import {toDateTimeInput} from "../../utils/date.js";
import physicalVisitService from "../../services/physical-visit.service.js";
import {isErrorResponse} from "../../utils/response.js";

const route = useRoute();

const offeringId = Number(route.params.offeringId);
const physicalVisitId = Number(route.params.physicalVisitId);

const number = ref(1)
const visitedAt = ref(toDateTimeInput(new Date()));

const apiError = ref(null);
const loadError = ref(null);
const info = ref("");

onMounted(async function() {
  const physicalVisitResponse = await physicalVisitService.getPhysicalVisitById(offeringId, physicalVisitId);
  if (isErrorResponse(physicalVisitResponse)) {
    loadError.value = physicalVisitResponse.data;
    return;
  }

  number.value = physicalVisitResponse.data.number;
  visitedAt.value = toDateTimeInput(physicalVisitResponse.data.visitedAt);
})

async function editPhysicalVisit() {
  apiError.value = null;

  const response = await physicalVisitService.editPhysicalVisit(offeringId, physicalVisitId,
      {number : number.value, visitedAt : new Date(visitedAt.value).toISOString()});

  if (isErrorResponse(response)) {
    apiError.value = response.data;
  }

  info.value = "Modifications enregistrées"

}
</script>

<template>
  <div class="d-flex flex-column gap-3 w-100 align-self-start">
    <router-link :to="`/services/${offeringId}`" class="btn btn-info align-self-start">{{ $t('common.back') }}</router-link>
    <h2>{{ $t('visits.editTitle') }}</h2>

    <p v-if="loadError" class="text-danger">{{ loadError }}</p>

    <form v-else class="d-flex flex-wrap gap-3 align-items-end" @submit.prevent="editPhysicalVisit">
      <div>
        <label for="visit-number" class="form-label">{{ $t('visits.count') }}</label>
        <input id="visit-number" v-model.number="number" type="number" min="1" step="1"
               class="form-control" required>
      </div>
      <div>
        <label for="visit-date" class="form-label">{{ $t('visits.date') }}</label>
        <input id="visit-date" v-model="visitedAt" type="datetime-local" class="form-control" required>
      </div>
      <button type="submit" class="btn btn-info">{{ $t('common.save') }}</button>
    </form>

    <p v-if="apiError" class="text-danger mb-0">{{ apiError }}</p>
    <p v-else-if="info" class="text-success mb-0">{{ info }}</p>
  </div>
</template>
