<template>
  <div class="login-card">
    <h2>Connexion</h2>
    <p>Veuillez vous connecter</p>

    <p v-if="errors" style="color: red; font-size: 13px;">{{ errors }}</p>

    <label>Login
      <input type="text" v-model="login">
    </label>
    <label>Password
      <input type="password" v-model="password">
    </label>
    <input type="button" value="Confirmer" @click="connexion">
  </div>
</template>

<script setup>

import { ref } from 'vue'
import { useRouter } from 'vue-router'
import UserService from "../services/user.service.js";
import {userRoles} from "../constants/data-constants.js";

const login = ref('')
const password = ref('')
const errors = ref('')
const router = useRouter()




async function connexion() {
    const result = await UserService.login(login.value, password.value);
    if (result.error!==0 || result.status!==200) {
      errors.value= result.data;
      return;
    }

    const user = result.data;
    localStorage.setItem('user', JSON.stringify({id: user.id, login: user.login, role: user.role}))

    if (user.role === userRoles.PROVIDER) {
      router.push('/prestataire')
    }

    else if (user.role === userRoles.ORGANIZER) {
      router.push('/organisateur')
  }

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