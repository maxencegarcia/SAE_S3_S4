<script setup>
import { computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useOfferingStore } from '../../store/offering.store.js'
import { offeringType } from '../../constants/data-constants.js'
import PhysicalVisitsView from '../../components/offerings/physical-visits/OfferingPhysicalVisits.vue'
import CommentsView from "../../components/offerings/comments/OfferingComments.vue";
import TimeSlotsView from "../../components/offerings/TimeSlots.vue";

const props = defineProps({ offeringId: { type: Number, required: true } })

const offeringStore = useOfferingStore()
const { offerings } = storeToRefs(offeringStore)
onMounted(() => offeringStore.loadOfferings())

const offering = computed(() => offerings.value.find(o => o.id === props.offeringId))

const offeringComponents = {
  [offeringType.PHYSICAL_VISITS_COUNT]: PhysicalVisitsView,
  [offeringType.COMMENTS] : CommentsView,
  [offeringType.TIMESLOT]: TimeSlotsView
}

</script>

<template>
  <component v-if="offering && offeringComponents[offering.type]"
             :is="offeringComponents[offering.type]" :offering="offering" />
  <p v-else class="text-muted fst-italic">{{ $t('offering.notFound') }}</p>
</template>

