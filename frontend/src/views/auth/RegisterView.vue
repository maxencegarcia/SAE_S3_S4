<template>
  <div class="login-card">
    <h2>Enregistrement</h2>
    <p>Veuillez vous enregistrer en tant qu'utilisateur</p>

    <p v-if="erreur" style="color: red; font-size: 13px;">{{ erreur }}</p>

    <form @submit.prevent="enregistrer">
      <label>Définissez votre login
        <input type="text" v-model="login" autocomplete="username">
      </label>
      <label>Définissez votre mot de passe
        <input type="password" v-model="password" autocomplete="new-password">
      </label>
      <label>Confirmez votre mot de passe
        <input type="password" v-model="confirmpassword" autocomplete="new-password">
      </label>
      <label>Définissez votre email
        <input type="email" v-model="email" autocomplete="email">
      </label>
      <button type="submit">Confirmer</button>
    </form>
  </div>
</template>

<script setup>

import { ref } from 'vue'
import { useRouter } from 'vue-router'
import UserService from "../../services/user.service.js";
import { isErrorResponse } from "../../utils/response.js";

const login = ref('')
const password = ref('')
const confirmpassword = ref('')
const email = ref('')
const erreur = ref('')
const router = useRouter()

async function enregistrer() {
  erreur.value = ''

  if (login.value === "" || password.value === "" || email.value === "") {
    erreur.value = "Le login, le mot de passe et l'email sont obligatoires"
    return;
  }
  if (password.value !== confirmpassword.value) {
    erreur.value = "Les deux mots de passe doivent être identiques"
    return;
  }

  const result = await UserService.register({ login: login.value, password: password.value, email: email.value });
  if (isErrorResponse(result)) {
    erreur.value = result.data;
    return;
  }

  router.push('/login')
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

