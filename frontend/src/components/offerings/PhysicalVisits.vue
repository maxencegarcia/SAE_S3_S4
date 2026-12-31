<script setup>
import {computed, ref, watch} from "vue"
import PhysicalVisitService from "../../services/physical-visit.service.js";
import {isErrorResponse} from "../../utils/response.js";
import UserService from "../../services/user.service.js";
import {offeringType, userRoles} from "../../constants/data-constants.js";
import {formatDateTime} from "../../utils/date.js";
import {useI18n} from "vue-i18n";
import {localized} from "../../i18n/index.js";

const props = defineProps({
  offering: {
    type: Object,
    required: true,
    validator: o => Number.isInteger(o?.id) && o.type === offeringType.PHYSICAL_VISITS_COUNT
  }
});


const { t } = useI18n();
const physicalVisits = ref([])
const loadError = ref(null);
const createError = ref(null);
const isProviderConnected = ref(false)
const visitNumber = ref(1);

const backLink = computed(() =>
    isProviderConnected.value ? '/prestataire' : `/prestataires/${props.offering.userId}`)

async function computeCanAdd() {
  const response = await UserService.getCurrentUser();
  if (isErrorResponse(response)) {
    isProviderConnected.value = false;
    return;
  }

  const user = response.data;
  isProviderConnected.value = user.role === userRoles.PROVIDER && user.id === props.offering.userId;
}

async function loadPhysicalVisits() {
  const response = await PhysicalVisitService.getPhysicalVisits(props.offering.id);
  if (isErrorResponse(response)) {
    loadError.value = response.data;
    physicalVisits.value = [];
    return;
  }

  physicalVisits.value = response.data;
  loadError.value = null;
}

watch(() => props.offering.id, async function () {
  await loadPhysicalVisits();
  await computeCanAdd();
}, {immediate: true})

async function callAddVisits(number) {
  number = Number(number);
  if (!Number.isInteger(number) || number <= 0) {
    createError.value = t('errors.visitorsMin');
    return;
  }

  const response = await PhysicalVisitService.createPhysicalVisit(props.offering.id, number);
  if (isErrorResponse(response)) {
    createError.value = response.data;
    return;
  }

  createError.value = null;
  visitNumber.value = 1;
  await loadPhysicalVisits();
}
</script>

<template>
  <div class="d-flex flex-column gap-3 w-100 align-self-start">
    <router-link :to="backLink" class="btn btn-info align-self-start">{{ $t('common.back') }}</router-link>
    <h2>{{ localized(offering, 'name') }}</h2>

    <form v-if="isProviderConnected && !loadError" class="d-flex flex-column gap-2"
          @submit.prevent="callAddVisits(visitNumber)">
      <div class="d-flex gap-2 align-items-center">
        <label for="visit-number">{{ $t('visits.count') }}</label>
        <input id="visit-number" v-model.number="visitNumber" type="number" min="1" step="1"
               class="form-control w-auto">
        <button type="submit" class="btn btn-info">{{ $t('common.add') }}</button>
      </div>
      <p v-if="createError" class="text-danger mb-0">{{ createError }}</p>
    </form>

    <p v-if="loadError" class="text-danger">{{ loadError }}</p>

    <p v-else-if="!physicalVisits.length" class="text-muted fst-italic">{{ $t('visits.empty') }}</p>

    <table v-else class="table table-sm">
      <thead>
      <tr>
        <th>{{ $t('visits.date') }}</th>
        <th>{{ $t('visits.visitors') }}</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="visit in physicalVisits" :key="visit.id">
        <td>{{ formatDateTime(visit.visitedAt) || $t('common.invalidDate') }}</td>
        <td>{{ visit.number }}</td>
      </tr>
      </tbody>
    </table>
  </div>
</template>

