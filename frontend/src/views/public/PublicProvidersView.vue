<script setup>
import {onMounted, ref, computed} from 'vue'
import { storeToRefs } from 'pinia'
import { useProviderStore } from '../../store/provider.store.js'
import {useRoute, useRouter} from "vue-router";
import LocationsService from "../../services/locations.service.js";
import {isErrorResponse} from "../../utils/response.js";
import {localized} from "../../i18n/index.js";
import HtmlContent from "../../components/HtmlContent.vue";

import {useOfferingStore} from "../../store/offering.store.js";


const router = useRouter()

const providerStore = useProviderStore();
const offeringStore = useOfferingStore();

const { providers } = storeToRefs(providerStore);
const {offerings} = storeToRefs(offeringStore);

const locations = ref([]);
const offeringTypes = computed(() => [...new Set(offerings.value.map(o => o.type))]);

const displayProviders = ref([])
const sortContains = ref("");
const sortOfferingTypes = ref([]);
const sortLocations = ref([]);


onMounted(async () => {
  await providerStore.loadProviders()
  await offeringStore.loadOfferings();

  displayProviders.value = providers.value;
  const locationsResponse = await LocationsService.getLocations();
  if (!isErrorResponse(locationsResponse))
    locations.value = locationsResponse.data;

})

function offeringTypesPerProvider() {
  const result = {};
  for (const offering of offerings.value) {
    const providerId = offering.userId;

    if (result[providerId]===undefined) {
      result[providerId] = [offering.type];
    }
    else {
      result[providerId].push(offering.type);
    }
  }

  return result;
}

function sortProviders() {
  const mapProviderOfferingTypes = offeringTypesPerProvider();
  displayProviders.value = providers.value
      .filter(p => (p.name.toLowerCase().includes(sortContains.value.trim().toLowerCase())) )
      .filter(p => ( sortOfferingTypes.value.every( type => ((mapProviderOfferingTypes[p.userId] ?? []) .includes(type)) ) ))
      .filter(p => ( sortLocations.value.length === 0 || sortLocations.value.includes( p.locationId)));
}

function resetSort() {
  displayProviders.value = providers.value;
  sortLocations.value = [];
  sortContains.value = "";
  sortOfferingTypes.value = [];
}


</script>

<template>
  <div class="d-flex flex-column gap-3 w-100">
    <h1>{{ $t('providers.title') }}</h1>

    <form class="card card-body text-start" @submit.prevent="sortProviders">
      <div class="row g-3">
        <div class="col-md-4">
          <label for="search-name" class="form-label fw-bold">{{ $t('providers.name') }}</label>
          <input id="search-name" v-model="sortContains" type="search" class="form-control">
        </div>

        <div class="col-md-4">
          <p class="form-label fw-bold">{{ $t('providers.offerings') }}</p>
          <div v-for="type in offeringTypes" :key="type" class="form-check">
            <input :id="`type-${type}`" v-model="sortOfferingTypes" type="checkbox" class="form-check-input" :value="type">
            <label :for="`type-${type}`" class="form-check-label">{{ $t(`offeringTypes.${type}`) }}</label>
          </div>
        </div>

        <div class="col-md-4">
          <p class="form-label fw-bold">{{ $t('providers.locations') }}</p>
          <div v-for="location in locations" :key="location.id" class="form-check form-check-inline">
            <input :id="`location-${location.id}`" v-model="sortLocations" type="checkbox" class="form-check-input" :value="location.id">
            <label :for="`location-${location.id}`" class="form-check-label">{{ location.name }}</label>
          </div>
        </div>
      </div>

      <div class="d-flex gap-2 mt-3">
        <button type="submit" class="btn btn-primary">{{ $t('providers.search') }}</button>
        <button type="button" class="btn btn-outline-secondary" @click="resetSort">{{ $t('providers.reset') }}</button>
      </div>
    </form>

    <p v-if="!providers.length" class="text-muted fst-italic">{{ $t('providers.empty') }}</p>
    <p v-else-if="!displayProviders.length" class="text-muted fst-italic">{{ $t('providers.noResult') }}</p>

    <div v-else class="row g-4">
      <div v-for="provider in displayProviders" :key="provider.userId" class="col-md-4">
        <div class="card">
          <img v-if="provider.image" class="card-img-top" :src="`/images/${provider.image}`" alt="">
          <div class="card-body">
            <h3>{{ provider.name }}</h3>
            <HtmlContent :html="localized(provider, 'presentation')" />
            <router-link class="btn btn-info" :to="`/prestataires/${provider.userId}`">
              {{ $t('providers.seePage') }}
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