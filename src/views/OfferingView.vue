<script setup>
import { computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useActivityStore } from '../store/offering.store.js'
import { offeringType } from '../constants/data-constants.js'
import PhysicalVisitsView from './PhysicalVisitsView.vue'
import CommentsView from "./CommentsView.vue";

const props = defineProps({ offeringId: { type: Number, required: true } })

const activityStore = useActivityStore()
const { activities } = storeToRefs(activityStore)
onMounted(() => activityStore.loadActivities())

const offering = computed(() => activities.value.find(o => o.id === props.offeringId))

const offeringComponents = {
  [offeringType.PHYSICAL_VISITS_COUNT]: PhysicalVisitsView,
  [offeringType.COMMENTS] : CommentsView
}
</script>

<template>
  <component v-if="offering && offeringComponents[offering.type]"
             :is="offeringComponents[offering.type]" :offering="offering" />
  <p v-else class="text-muted fst-italic">Prestation introuvable.</p>
</template>

