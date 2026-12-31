<script setup>


import { useRoute, useRouter } from 'vue-router'
import {useOfferingStore} from "../../store/offering.store.js";
import {useProviderStore} from "../../store/provider.store.js";
import {computed, onMounted} from "vue";
import {localized} from "../../i18n/index.js";

const offeringStore = useOfferingStore();
const providerStore = useProviderStore();

onMounted( () => {
  offeringStore.loadOfferings();
  providerStore.loadProviders();
})

const route = useRoute()
const router = useRouter()

const id = route.params.id

const provider = computed(() => providerStore.providers.find( o => o.userId === Number(id) ));
const offerings = computed(() => offeringStore.offerings.filter(o => o.userId === Number(id) ));

</script>

<template>
  <div class="d-flex flex-column gap-3 w-100">
    <router-link class="btn btn-warning align-self-start" to="/prestataires">{{ $t('common.back') }}</router-link>

    <div v-if="provider" class="card">
      <div class="card-body">
        <h1>{{ provider.name }}</h1>
        <div v-html="localized(provider, 'presentation')"></div>
      </div>
    </div>

    <h2>{{ $t('providers.offerings') }}</h2>

    <p v-if="offerings.length === 0" class="text-muted fst-italic">
      {{ $t('providers.noOffering') }}
    </p>

    <div v-else class="row g-4">
      <div v-for="offering in offerings" :key="offering.id" class="col-md-4">
        <div class="card">
          <img v-if="offering.image" class="card-img-top" :src="`/images/${offering.image}`" alt="">
          <div class="card-body">
            <h3>{{ localized(offering, 'name') }}</h3>
            <p v-if="offering.description">{{ localized(offering, 'description') }}</p>
            <router-link class="btn btn-info" :to="`/services/${offering.id}`">{{ $t('providers.seeOffering') }}</router-link>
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

