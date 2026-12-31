<script setup>
import { computed } from 'vue'
import TicketService from '../services/ticket.service.js'

// recomputed automatically each time the cart changes
const count = computed(() => TicketService.getCartCountFromLocalSource())
</script>

<template>
  <router-link to="/panier" :aria-label="$t('nav.cart')">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="2"
         stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="9" cy="21" r="1"/>
      <circle cx="20" cy="21" r="1"/>
      <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>
    </svg>
    <span v-if="count > 0" class="cart-count">{{ count }}</span>
  </router-link>
</template>

<style scoped>
.cart-count {
  margin-left: 0.4rem;
  min-width: 1.4rem;
  padding: 0 0.4rem;
  border-radius: 999px;
  background: #ffffff;
  color: #534ab7;
  font-size: 0.8rem;
  text-align: center;
}
</style>

