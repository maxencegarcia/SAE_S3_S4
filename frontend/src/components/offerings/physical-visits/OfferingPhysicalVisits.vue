<script setup>
import {computed, ref, watch} from "vue"
import PhysicalVisitService from "../../../services/physical-visit.service.js";
import {isErrorResponse} from "../../../utils/response.js";
import UserService from "../../../services/user.service.js";
import {offeringType, userRoles} from "../../../constants/data-constants.js";
import {formatDateTime, toDateTimeInput} from "../../../utils/date.js";
import {useI18n} from "vue-i18n";
import {localized} from "../../../i18n/index.js";
import Organizer from "../../../router/organizer.js";
import PhysicalVisit from "./PhysicalVisit.vue";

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
const apiError = ref(null);
const canManage = ref(false)

const number = ref(1);
const visitedAt = ref(toDateTimeInput(new Date()));



const backLink = ref('/');
const backLinks = {
  [userRoles.PROVIDER]: '/prestataire',
  [userRoles.ORGANIZER]: '/organisateur',
}

async function loadUserAccess() {
  const response = await UserService.getCurrentUser();
  const user = isErrorResponse(response) ? null : response.data;

  canManage.value = user?.role === userRoles.ORGANIZER || user?.id === props.offering.userId;
  backLink.value = backLinks[user?.role] ?? `/prestataires/${props.offering.userId}`;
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
  await loadUserAccess();
}, {immediate: true})

async function callAddVisits() {
  apiError.value = null;
  const response = await PhysicalVisitService.createPhysicalVisit(props.offering.id,
      {number : number.value, visitedAt : new Date(visitedAt.value).toISOString()});
  if (isErrorResponse(response)) {
    apiError.value = response.data;
    return;
  }

  apiError.value = null;
  number.value = 1;
  visitedAt.value = toDateTimeInput(new Date());
  await loadPhysicalVisits();
}

async function callDeleteVisit(physicalVisitId) {
  apiError.value = null;
  const response = await PhysicalVisitService.deletePhysicalVisit(props.offering.id, physicalVisitId);
  if (isErrorResponse(response)) {
    apiError.value = response.data;
    return;
  }

  await loadPhysicalVisits();
}
</script>

<template>
  <div class="d-flex flex-column gap-3 w-100 align-self-start">
    <router-link :to="backLink" class="btn btn-info align-self-start">{{ $t('common.back') }}</router-link>
    <h2>{{ localized(offering, 'name') }}</h2>

    <form v-if="canManage && !loadError" class="d-flex flex-wrap gap-3 align-items-end"
          @submit.prevent="callAddVisits">
      <div>
        <label for="visit-number" class="form-label">{{ $t('visits.count') }}</label>
        <input id="visit-number" v-model.number="number" type="number" min="1" step="1"
               class="form-control" required>
      </div>
      <div>
        <label for="visit-date" class="form-label">{{ $t('visits.date') }}</label>
        <input id="visit-date" v-model="visitedAt" type="datetime-local" class="form-control" required>
      </div>
      <button type="submit" class="btn btn-info">{{ $t('common.add') }}</button>
    </form>

    <p v-if="apiError" class="text-danger mb-0">{{ apiError }}</p>

    <p v-if="loadError" class="text-danger">{{ loadError }}</p>
    <p v-else-if="!physicalVisits.length" class="text-muted fst-italic">{{ $t('visits.empty') }}</p>

    <table v-else class="table table-sm align-middle">
      <thead>
      <tr>
        <th>{{ $t('visits.date') }}</th>
        <th>{{ $t('visits.visitors') }}</th>
        <th v-if="canManage"></th>
      </tr>
      </thead>
      <tbody>
      <PhysicalVisit v-for="visit in physicalVisits" :key="visit.id"
                     :display-data="{ ...visit, canManage }"
                     @delete="callDeleteVisit" />
      </tbody>
    </table>
  </div>
</template>

