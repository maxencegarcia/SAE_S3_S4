<script setup>
import { ref, computed } from 'vue'
import TicketService from '../../services/ticket.service.js'
import { localized } from '../../i18n/index.js'

const lignes = computed(() => TicketService.getCartLinesFromLocalSource())
const total = computed(() => TicketService.getCartTotalFromLocalSource())
// null when the visitor is not connected: the email field is shown in that case
const emailCompte = TicketService.getBuyerEmailFromLocalSource()

const email = ref('')
const numero = ref('')
const expiration = ref('')
const cvc = ref('')
const erreur = ref('')
// filled after a successful purchase: { commande, mail }
const confirmation = ref(null)

async function payer() {
  erreur.value = ''
  const result = await TicketService.checkoutFromLocalSource({
    email: email.value,
    carte: { numero: numero.value, expiration: expiration.value, cvc: cvc.value }
  })
  if (result.error !== 0) {
    erreur.value = result.data
    return
  }
  confirmation.value = result.data
}
</script>

<template>
  <div class="panier">
    <!-- purchase done -->
    <div v-if="confirmation" class="carte">
      <h2>{{ $t('cart.thanks') }}</h2>
      <p>{{ $t('cart.sent', { email: confirmation.mail.to }) }}</p>
      <p class="apercu-titre">{{ $t('cart.mailPreview') }}</p>
      <pre class="apercu">{{ confirmation.mail.subject }}

{{ confirmation.mail.body }}</pre>
      <router-link to="/billetterie">{{ $t('cart.backToTicketing') }}</router-link>
    </div>

    <!-- empty cart -->
    <div v-else-if="lignes.length === 0" class="carte">
      <h2>{{ $t('cart.title') }}</h2>
      <p>{{ $t('cart.empty') }}</p>
      <router-link to="/billetterie">{{ $t('cart.seeTicketing') }}</router-link>
    </div>

    <!-- cart content, then payment form -->
    <div v-else class="carte">
      <h2>{{ $t('cart.title') }}</h2>
      <ul class="lignes">
        <li v-for="ligne in lignes" :key="ligne.id">
          <span class="nom">{{ localized(ligne, 'nom') }}</span>
          <!-- the line total and the order total update by themselves (computed) -->
          <div class="quantite">
            <button type="button" class="bouton-quantite moins" :aria-label="$t('cart.removeOne')"
                    @click="TicketService.removeOneFromCartFromLocalSource(ligne.id)">−</button>
            <span>{{ ligne.quantite }}</span>
            <button type="button" class="bouton-quantite plus" :aria-label="$t('cart.addOne')"
                    @click="TicketService.addToCartFromLocalSource(ligne.id)">+</button>
          </div>
          <span class="prix">{{ $t('common.price', { amount: ligne.total }) }}</span>
        </li>
      </ul>
      <p class="total">{{ $t('cart.total', { total: $t('common.price', { amount: total }) }) }}</p>

      <form @submit.prevent="payer">
        <p v-if="emailCompte">{{ $t('cart.sentTo', { email: emailCompte }) }}</p>
        <label v-else>{{ $t('cart.email') }}
          <input type="email" v-model="email" required>
        </label>

        <label>{{ $t('cart.cardNumber') }}
          <input type="text" v-model="numero" inputmode="numeric" maxlength="19"
                 placeholder="1234 5678 9012 3456" required>
        </label>
        <div class="ligne-carte">
          <label>{{ $t('cart.expiration') }}
            <input type="text" v-model="expiration" maxlength="5" :placeholder="$t('cart.expirationFormat')" required>
          </label>
          <label>{{ $t('cart.cvc') }}
            <input type="text" v-model="cvc" inputmode="numeric" maxlength="3" placeholder="123" required>
          </label>
        </div>

        <p v-if="erreur" class="erreur">{{ erreur }}</p>
        <button type="submit" class="payer">{{ $t('cart.pay', { total: $t('common.price', { amount: total }) }) }}</button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.panier {
  width: 100%;
  display: flex;
  justify-content: center;
}

.carte {
  background: #ffffff;
  border: 0.5px solid #d3d1c7;
  border-radius: 12px;
  padding: 2rem 2.5rem;
  width: 100%;
  max-width: 480px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.lignes {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0;
}

.lignes li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.nom {
  flex: 1;
}

.prix {
  min-width: 3.5rem;
  text-align: right;
}

.quantite {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.quantite span {
  min-width: 1.2rem; /* same width for every digit so the buttons stay aligned */
  text-align: center;
}

.bouton-quantite {
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 50%;
  color: #ffffff;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.plus {
  background: #2f9e44;
}

.plus:hover {
  background: #237a34;
}

.moins {
  background: #d63031;
}

.moins:hover {
  background: #ab2425;
}

.total {
  font-weight: 600;
}

.carte a {
  color: #534ab7;
}

form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  color: #5f5e5a;
}

.ligne-carte {
  display: flex;
  gap: 1rem;
}

.ligne-carte label {
  flex: 1;
  min-width: 0; /* lets the two fields shrink inside the card */
}

input {
  width: 100%;
  padding: 8px 10px;
  border: 0.5px solid #d3d1c7;
  border-radius: 6px;
  font-size: 14px;
  background: #ffffff;
  color: #2c2c2a;
}

.erreur {
  color: red;
  font-size: 13px;
}

.apercu-titre {
  font-size: 13px;
  color: #888780;
}

.apercu {
  background: #f5f4ef;
  border-radius: 6px;
  padding: 0.8rem;
  font-size: 13px;
  white-space: pre-wrap;
}

.payer {
  padding: 9px 16px;
  background: #534ab7;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.payer:hover {
  background: #3c3489;
}
</style>

