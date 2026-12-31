<script setup>
import { ref } from 'vue'
import TicketService from '../../services/ticket.service.js'

const billets = TicketService.getBilletsFromLocalSource().data
const message = ref('')

function ajouter(billet) {
  TicketService.addToCartFromLocalSource(billet.id)
  message.value = billet.nom + ' ajouté au panier'
}
</script>

<template>
  <div class="billetterie">
    <h2>Billetterie</h2>
    <p>Choisissez votre billet pour le Game Award Édition 2026.</p>
    <p v-if="message" class="message">{{ message }}</p>

    <div class="liste-billets">
      <article v-for="billet in billets" :key="billet.id" class="billet-card">
        <h3>{{ billet.nom }}</h3>
        <p>{{ billet.description }}</p>
        <strong>{{ billet.prix }} €</strong>
        <button @click="ajouter(billet)">Ajouter au panier</button>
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

