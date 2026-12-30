<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import MailPreview from '../../components/MailPreview.vue'
import ParticipationRequestService from '../../services/participation-requests.service.js'
import { isErrorResponse } from '../../utils/response.js'
import {useProviderStore} from "../../store/provider.store.js";

const route = useRoute()

const requestId = Number(route.params.id)
const participationRequest = ref(null)
const error = ref('')

// filled once the request is accepted
const sentMail = ref(null)

onMounted(async () => {
  const response = await ParticipationRequestService.getParticipationRequest(requestId)
  if (isErrorResponse(response)) {
    error.value = response.data
    return
  }
  participationRequest.value = response.data
})

async function accept() {
  error.value = ''
  const response = await ParticipationRequestService.acceptParticipationRequest(requestId)
  if (isErrorResponse(response)) {
    console.log(response)
    error.value = response.data
    return
  }
  await useProviderStore().loadProviders();
  // show the mail instead of leaving the page
  sentMail.value = response.data.mail}
</script>

<template>
  <section class="request-details-page">
    <h2>Demande de participation</h2>

    <p v-if="error" class="text-danger">{{ error }}</p>

    <!-- after accept -->
    <template v-if="sentMail">
      <MailPreview :mail="sentMail" />
      <router-link to="/organisateur/demandes-prestation">Retour aux demandes</router-link>
    </template>

    <template v-else-if="participationRequest">
      <div class="infos">
        <div class="header">
          <h3>{{ participationRequest.providerName }}</h3>
          <span class="badge">{{ participationRequest.status }}</span>
        </div>
        <h5>Description</h5>
        <p class="description">{{ participationRequest.description }}</p>

        <ul>
          <li><strong>Email</strong> {{ participationRequest.email }}</li>
        </ul>
      </div>

      <div class="actions">
        <button class="btn btn-accept" @click="accept">Accepter</button>
        <router-link class="btn btn-reject" :to="`/organisateur/demandes-prestation/refuser/${requestId}`">
          Refuser
        </router-link>
      </div>
    </template>
  </section>
</template>

<style scoped>
.request-details-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  width: 100%;
  align-self: stretch;
  padding: 32px 16px;
  box-sizing: border-box;
}

h2 {
  margin: 0;
  text-align: center;
}

.infos {
  width: 100%;
  max-width: 720px;
  box-sizing: border-box;
  padding: 28px 32px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-top: 6px solid #f59e0b;
  border-radius: 14px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.07);
  animation: appear 0.25s ease-out;
}

@keyframes appear {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding-bottom: 16px;
  border-bottom: 1px solid #f1f1f1;
}

.header h3 {
  margin: 0;
  font-size: 1.5rem;
}

.badge {
  padding: 4px 12px;
  font-size: 0.8rem;
  font-weight: 600;
  background: #fef3c7;
  color: #92400e;
  border-radius: 999px;
  text-transform: capitalize;
}

.description {
  margin: 20px 0;
  padding: 14px 16px;
  color: #4b5563;
  line-height: 1.6;
  text-align: left;
  white-space: pre-line;
  background: #fafafa;
  border-left: 3px solid #fcd34d;
  border-radius: 6px;
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

li {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 14px;
  background: #f9fafb;
  border-radius: 8px;
  font-size: 0.95rem;
  text-align: left;
  word-break: break-word;
}

li strong {
  font-size: 0.75rem;
  font-weight: 600;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  width: 100%;
  max-width: 720px;
}

.btn {
  flex: 1;
  max-width: 220px;
  padding: 12px 22px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1rem;
  text-align: center;
  text-decoration: none;
  color: #fff;
  cursor: pointer;
  transition: filter 0.15s, transform 0.1s;
}

.btn-accept {
  background: #16a34a;
  box-shadow: 0 2px 8px rgba(22, 163, 74, 0.3);
}

.btn-reject {
  background: #dc2626;
  box-shadow: 0 2px 8px rgba(220, 38, 38, 0.3);
}

.btn:hover { filter: brightness(1.1); }
.btn:active { transform: scale(0.96); }

@media (max-width: 600px) {
  .infos { padding: 20px; }
  .actions { flex-direction: column; align-items: stretch; }
  .btn { max-width: none; }
}
</style>

