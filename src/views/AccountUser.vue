<template>
  <div class="login-card">
    <h2>Gestion du compte</h2>
    <p>gerer votre compte ici</p>
    <button @click="ouvrirPopup"> modifier mon compte </button>
    <button @click="deleateaccount">suuprimer mon compte</button>
  </div>
<!--  pop up de modification de compte-->
    <div v-if="popupOuverte" class="overlay">
      <div class="popup">
        <h2>Modifier les informations de votre compte si vous ne souhaiter pas qu'une information soit modifier alors laisser la case vide</h2>
        login
        <input type="text" placeholder="Nouveau login" v-model="login">
        email
        <input type="text" placeholder="Nouveau email" v-model="email">
        mot de passe
        <input type="text" placeholder="Nouveau mot de passe " v-model="password">

        <div class="actions">
          <button @click="ModifyAccount">
            Valider
          </button>

          <button @click="fermerPopup">
            Annuler
          </button>
        </div>
      </div>
    </div>
</template>

<script setup>

import { ref } from 'vue'
import { useRouter } from 'vue-router'
import UserService from "../services/user.service.js";
import userService from "../services/user.service.js";
const user = JSON.parse(localStorage.getItem('user') || 'null')
const router = useRouter()
const popupOuverte = ref(false)
const login = ref()
const password = ref()
const email = ref()


function ModifyAccount(){
  userService.ModifyAccountFromLocalSource(user.id, login.value, password.value, email.value)
  fermerPopup()
}

function deleateaccount(){
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  UserService.RemoveUserAccountFromLocalSource(user.id)
  deconnexion() // sinon il ne deconnectais pas automatiquement
}
function deconnexion() {
  localStorage.removeItem('user')
  router.push('/')
}

function ouvrirPopup() {
  popupOuverte.value = true
}

function fermerPopup() {
  popupOuverte.value = false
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