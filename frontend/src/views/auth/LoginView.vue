<template>
  <div class="login-card">
    <h2>{{ $t('login.title') }}</h2>
    <p>{{ $t('login.intro') }}</p>

    <p v-if="errors" style="color: red; font-size: 13px;">{{ errors }}</p>

    <form @submit.prevent="connexion">
      <label>{{ $t('login.login') }}
        <input type="text" v-model="login" autocomplete="username">
      </label>
      <label>{{ $t('login.password') }}
        <input type="password" v-model="password" autocomplete="current-password">
      </label>
      <button type="submit">{{ $t('common.confirm') }}</button>
    </form>
  </div>
</template>

<script setup>

import { ref } from 'vue'
import { useRouter } from 'vue-router'
import UserService from "../../services/user.service.js";
import { userRoles } from "../../constants/data-constants.js";
import { isErrorResponse } from "../../utils/response.js";

const login = ref('')
const password = ref('')
const errors = ref('')
const router = useRouter()

async function connexion() {
  errors.value = ''
  const result = await UserService.login(login.value, password.value);
  if (isErrorResponse(result)) {
    errors.value = result.data;
    return;
  }

  const session = result.data;
  localStorage.setItem('user', JSON.stringify(session))

  if (session.role === userRoles.PROVIDER)
    router.push('/prestataire')
  else if (session.role === userRoles.ORGANIZER)
    router.push('/organisateur')
  else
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

