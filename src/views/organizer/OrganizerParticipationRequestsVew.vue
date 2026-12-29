<script setup>
import { onMounted, ref } from 'vue'
import ParticipationRequestService from '../../services/participation-requests.service.js'

const participationRequests = ref([])

onMounted(async () => {
  participationRequests.value = (await ParticipationRequestService.getPendingParticipationRequests()).data
})
</script>

<template>
  <section class="participation-requests-page">
    <h2>Demandes de participation en attente</h2>

    <p v-if="!participationRequests.length" class="empty">
      Rien à valider.
    </p>

    <article v-for="request in participationRequests" :key="request.id" class="request-card">
      <div class="infos">
        <h3>{{ request.providerName }}</h3>
        <p class="description">{{ request.description }}</p>
        <ul>
          <li><strong>Email :</strong> {{ request.email }}</li>
        </ul>
      </div>

      <div class="actions">
        <router-link :to="`/organisateur/demandes-prestation/details/${request.id}`" class="btn btn-primary">
          Détails
        </router-link>
      </div>
    </article>
  </section>
</template>

<style scoped>
.participation-requests-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  width: 100%;
  padding: 24px 16px;
}

h2 {
  text-align: center;
  margin-bottom: 8px;
}

.empty {
  color: #888;
  font-style: italic;
}

.request-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  width: 100%;
  max-width: 800px;
  padding: 20px 24px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-left: 5px solid #f59e0b;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: transform 0.15s, box-shadow 0.15s;
}

.request-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

.request-card h3 {
  margin: 0;
}

.description {
  margin: 8px 0;
  color: #4b5563;
  text-align: left;
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
  font-size: 0.9rem;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.btn {
  padding: 10px 22px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  color: #fff;
  cursor: pointer;
  transition: filter 0.15s, transform 0.1s;
}

.btn:hover { filter: brightness(1.1); }
.btn:active { transform: scale(0.96); }

@media (max-width: 600px) {
  .request-card { flex-direction: column; align-items: stretch; }
  .actions { flex-direction: row; }
  .btn { flex: 1; }
}
</style>

