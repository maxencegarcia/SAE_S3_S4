<script setup>
import { ref, computed, onMounted } from 'vue'
import UserService from '../../services/user.service.js'
import OfferingService from '../../services/offering.service.js'
import PhysicalVisitService from '../../services/physical-visit.service.js'
import { offeringType } from '../../constants/data-constants.js'


const visits = ref([])
const selectedDay = ref('')
const dayOf = (visit) => new Date(visit.visitedAt).toLocaleDateString('fr-CA')
const days = computed(() => [...new Set(visits.value.map(dayOf))])

onMounted(async () => {
  const user = (await UserService.getCurrentUser()).data
  const offerings = (await OfferingService.getOfferings()).data
  const counters = offerings.filter(o => o.userId === user.id && o.type === offeringType.PHYSICAL_VISITS_COUNT)

  let allVisits = []
  for (const counter of counters) {
    const response = await PhysicalVisitService.getPhysicalVisits(counter.id)
    if (!response.error) allVisits = allVisits.concat(response.data)
  }
  allVisits.sort((a, b) => a.visitedAt.localeCompare(b.visitedAt))
  visits.value = allVisits
  selectedDay.value = days.value.at(-1) || ''
})

// pour changement de joiur
const lines = computed(() => {
  const totals = {}
  for (const visit of visits.value) {
    // nouveau : on ignore les autres jours
    if (dayOf(visit) !== selectedDay.value) continue
    const hour = new Date(visit.visitedAt).getHours()
    totals[hour] = (totals[hour] || 0) + visit.number
  }

  const hours = Object.keys(totals).map(Number)
  if (hours.length === 0) return []

  // object vers tableau pour vfor
  const result = []
  // premiere to last 0 sinon
  for (let h = Math.min(...hours); h <= Math.max(...hours); h++) {
    result.push({ hour: h + 'h', total: totals[h] || 0 })
  }
  return result
})
</script>
<template>
  <h1>Visiteurs par heure</h1>
  <select v-if="days.length > 0" v-model="selectedDay" class="m-3">
    <option v-for="day in days" :key="day" :value="day">
      {{ new Date(day + 'T12:00').toLocaleDateString('fr-FR') }}
    </option>
  </select>
  <p v-if="lines.length === 0">Aucune visite.</p>
  <div v-else class="histogramme">
    <div v-for="line in lines" :key="line.hour" class="colonne">
      <span class="total">{{ line.total }}</span>
      <!-- la + grande prend 20pc les autres sont propor a elle -->
      <div class="barre" :style="{ height: line.total / Math.max(...lines.map(l => l.total)) * 200 + 'px' }"></div>
      <span class="heure">{{ line.hour }}</span>
    </div>
  </div>
</template>

<style scoped>
.histogramme {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  margin: 16px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow-x: auto;
}

.colonne {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  min-width: 60px;
}

.barre {
  width: 100%;
  max-width: 50px;
  background: linear-gradient(#8a82e0, #534ab7);
  border-radius: 8px 8px 0 0;
}

.barre:hover { opacity: 0.7; }
.total { font-weight: bold; }
.heure { font-size: 0.8rem; margin-top: 6px; white-space: nowrap; }
</style>