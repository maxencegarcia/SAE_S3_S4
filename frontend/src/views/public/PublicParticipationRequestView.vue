<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import ParticipationRequestService from '../../services/participation-requests.service.js'
import { isErrorResponse } from '../../utils/response.js'

const router = useRouter()
const { t } = useI18n()

const login = ref('')
const providerName = ref('')
const email = ref('')
const description = ref('')
const error = ref('')

async function submit() {
  error.value = ''

  if (!login.value || !providerName.value || !email.value || !description.value) {
    error.value = t('errors.allFieldsRequired')
    return
  }

  const response = await ParticipationRequestService.proposeParticipationRequest({
    login: login.value,
    providerName: providerName.value,
    email: email.value,
    description: description.value
  })

  if (isErrorResponse(response)) {
    error.value = response.data
    return
  }

  router.push('/')
}
</script>

<template>
  <div class="request-page">
    <h2>{{ $t('participation.title') }}</h2>
    <p v-if="error" class="text-danger">{{ error }}</p>

    <form @submit.prevent="submit">
      <label>{{ $t('participation.login') }}
        <input class="form-control" type="text" v-model="login" autocomplete="username">
      </label>

      <label>{{ $t('participation.providerName') }}
        <input class="form-control" type="text" v-model="providerName">
      </label>

      <label>{{ $t('participation.email') }}
        <input class="form-control" type="email" v-model="email">
      </label>

      <label>{{ $t('participation.description') }}
        <textarea class="form-control" rows="5" v-model="description"></textarea>
      </label>

      <div class="d-flex gap-2">
        <button class="btn btn-success" type="submit">{{ $t('common.send') }}</button>
        <router-link class="btn btn-danger" to="/">{{ $t('common.cancel') }}</router-link>
      </div>
    </form>
  </div>
</template>

<style scoped>
.request-page {
  width: 100%;
  max-width: 500px;
  align-self: flex-start;
}

form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

label {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
</style>

