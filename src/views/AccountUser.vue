<template>
  <div class="login-card">
    <h2>Gestion du compte</h2>
    <p>gerer votre compte ici</p>
    <button> modifier mon compte </button>
    <button @click="deleateaccount">suuprimer mon compte</button>
  </div>
</template>

<script setup>

import { ref } from 'vue'
import { useRouter } from 'vue-router'
import UserService from "../services/user.service.js";
const router = useRouter()

function deleateaccount(){
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  UserService.RemoveUserAccountFromLocalSource(user.id)
  deconnexion() // sinon il ne deconnectais pas automatiquement
}
function deconnexion() {
  localStorage.removeItem('user')
  router.push('/')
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

</style>