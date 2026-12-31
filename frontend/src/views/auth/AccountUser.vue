<template>
  <div class="login-card">
    <h2>{{ $t('account.title') }}</h2>
    <p>{{ $t('account.intro') }}</p>
    <p v-if="erreur" style="color: red; font-size: 13px;">{{ erreur }}</p>
    <button @click="ouvrirPopup">{{ $t('account.edit') }}</button>
    <button @click="supprimerCompte">{{ $t('account.delete') }}</button>
  </div>
<!--  pop up de modification de compte-->
    <div v-if="popupOuverte" class="overlay">
      <div class="popup">
        <h2>{{ $t('account.editIntro') }}</h2>
        {{ $t('account.login') }}
        <input type="text" :placeholder="$t('account.newLogin')" v-model="login">
        {{ $t('account.email') }}
        <input type="email" :placeholder="$t('account.newEmail')" v-model="email">
        {{ $t('account.password') }}
        <input type="password" :placeholder="$t('account.newPassword')" v-model="password">

        <div class="actions">
          <button @click="modifierCompte">
            {{ $t('account.submit') }}
          </button>

          <button @click="fermerPopup">
            {{ $t('common.cancel') }}
          </button>
        </div>
      </div>
    </div>
</template>

<script setup>

import { ref } from 'vue'
import { useRouter } from 'vue-router'
import UserService from "../../services/user.service.js";
import { isErrorResponse } from "../../utils/response.js";

const user = JSON.parse(localStorage.getItem('user') || 'null')
const router = useRouter()
const popupOuverte = ref(false)
const login = ref('')
const password = ref('')
const email = ref('')
const erreur = ref('')

async function modifierCompte() {
  erreur.value = ''
  const result = await UserService.modifyAccount(user.id, {
    login: login.value,
    password: password.value,
    email: email.value
  })
  if (isErrorResponse(result)) {
    erreur.value = result.data
    return
  }
  // garde la session à jour si le login a changé
  localStorage.setItem('user', JSON.stringify({ ...user, login: result.data.login }))
  fermerPopup()
}

async function supprimerCompte() {
  erreur.value = ''
  const result = await UserService.removeUserAccount(user.id)
  if (isErrorResponse(result)) {
    erreur.value = result.data
    return
  }
  deconnexion() // sinon il ne se déconnecte pas automatiquement
}

async function deconnexion() {
  await UserService.logout()
  router.push('/')
}

function ouvrirPopup() {
  popupOuverte.value = true
}

function fermerPopup() {
  popupOuverte.value = false
  login.value = ''
  password.value = ''
  email.value = ''
}
</script>

<style scoped>

.tabs {
  display: flex;
  border-bottom: 2px solid #e5e5e5;
  margin-bottom: 24px;
}

.tab {
  flex: 1;
  text-align: center;
  padding: 10px 4px;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  color: #888;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
  transition: color 0.2s, border-color 0.2s;
}

.tab:hover {
  color: #333;
}

.tab-active {
  color: #2563eb;
  border-bottom-color: #2563eb;
  font-weight: 600;
}
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.popup {
  background: #1b1e2b;
  color: white;
  padding: 30px;
  border-radius: 15px;
  width: 350px;
  border: 1px solid #303448;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
}

.popup h2 {
  margin-bottom: 20px;
}

.popup input {
  width: 100%;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #454960;
  background: #292d3d;
  color: white;
  margin-bottom: 20px;
}

.actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
</style>

