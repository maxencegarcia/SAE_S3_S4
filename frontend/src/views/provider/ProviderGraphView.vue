<script setup>
import { ref, onMounted } from 'vue'
import UserService from '../../services/user.service.js'
import OfferingService from '../../services/offering.service.js'
import PhysicalVisitService from '../../services/physical-visit.service.js'
import { offeringType } from '../../constants/data-constants.js'


const lignes = ref([])
onMounted(async () => {
  const user = (await UserService.getCurrentUser()).data
  const offerings = (await OfferingService.getOfferings()).data
  const compteurs = offerings.filter(o => o.userId === user.id && o.type === offeringType.PHYSICAL_VISITS_COUNT)

  let visites = []
  for (const compteur of compteurs) {
    const reponse = await PhysicalVisitService.getPhysicalVisits(compteur.id)
    if (!reponse.error) visites = visites.concat(reponse.data)
  }
  visites.sort((a, b) => a.visitedAt.localeCompare(b.visitedAt))
  const totaux = {}
  for (const visite of visites) {
    const date = new Date(visite.visitedAt)
    const heure = date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' + date.getHours() + 'h'
    totaux[heure] = (totaux[heure] || 0) + visite.number
  }

  // object vers tableau pour vfor
  lignes.value = Object.entries(totaux).map(([heure, total]) => ({ heure, total }))
})
</script>
<template>
  <h1>Visiteurs par heure</h1>

  <p v-if="lignes.length === 0">Aucune visite.</p>

  <div v-else class="histogramme">
    <div v-for="ligne in lignes" :key="ligne.heure" class="colonne">
      <span class="total">{{ ligne.total }}</span>
      <!-- la + grande prend 20pc les autres sont propor a elle -->
      <div class="barre" :style="{ height: ligne.total / Math.max(...lignes.map(l => l.total)) * 200 + 'px' }"></div>
      <span class="heure">{{ ligne.heure }}</span>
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