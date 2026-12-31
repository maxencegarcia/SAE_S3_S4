<script setup>
import { ref } from 'vue'
import TicketService from '../../services/ticket.service.js'
import { localized } from '../../i18n/index.js'

const billets = TicketService.getBilletsFromLocalSource().data
const dernierAjout = ref(null)

function ajouter(billet) {
  TicketService.addToCartFromLocalSource(billet.id)
  dernierAjout.value = billet
}
</script>

<template>
  <div class="billetterie">
    <h2>{{ $t('ticketing.title') }}</h2>
    <p>{{ $t('ticketing.intro', { event: $t('ticketing.eventName') }) }}</p>
    <p v-if="dernierAjout" class="message">{{ $t('ticketing.added', { name: localized(dernierAjout, 'nom') }) }}</p>

    <div class="liste-billets">
      <article v-for="billet in billets" :key="billet.id" class="billet-card">
        <h3>{{ localized(billet, 'nom') }}</h3>
        <p>{{ localized(billet, 'description') }}</p>
        <strong>{{ $t('common.price', { amount: billet.prix }) }}</strong>
        <button @click="ajouter(billet)">{{ $t('ticketing.addToCart') }}</button>
      </article>
    </div>
  </div>
</template>

<style scoped>
.billetterie {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.message {
  color: #534ab7;
  font-size: 14px;
}

.liste-billets {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1.5rem;
}

.billet-card {
  background: #ffffff;
  border: 0.5px solid #d3d1c7;
  border-radius: 12px;
  padding: 1.5rem 2rem;
  width: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.8rem;
}

.billet-card strong {
  font-size: 1.4rem;
  color: #534ab7;
}

.billet-card button {
  padding: 9px 16px;
  background: #534ab7;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.billet-card button:hover {
  background: #3c3489;
}
</style>

