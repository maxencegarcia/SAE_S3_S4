<script setup>
import {onMounted, ref} from "vue";
import eventService from "../../services/event.service.js";
import {isErrorResponse} from "../../utils/response.js";
import HtmlEditor from "../../components/HtmlEditor.vue";

const title = ref("");
const presentation = ref("");

const info = ref("");

const loadError = ref("")
const editError = ref("");
const validationError = ref("");

onMounted(async function() {
  const eventResponse = await eventService.getEvent();
  if (isErrorResponse(eventResponse)) {
    loadError.value = eventResponse.data;
    return;
  }

  const event = eventResponse.data;
  title.value = event.title;
  presentation.value = event.presentation;
})

function clearMessages() {
  loadError.value="";
  editError.value="";
  validationError.value="";
  info.value="";
}
async function edit() {
  clearMessages();

  if (!title.value.trim() || !presentation.value.trim()) {
    validationError.value = "Le titre et la présentation sont obligatoires"
    return;
  }

  const editResponse = await eventService.editEvent(title.value, presentation.value);
  if (isErrorResponse(editResponse)) {
    editError.value = editResponse.data;
    return;
  }

  const event = editResponse.data;
  title.value = event.title;
  presentation.value = event.presentation;

  info.value = "Page d'accueil enregistrée";
}
</script>

<template>
  <div class="d-flex flex-column gap-3 w-100">
    <h2>Modifier la page d'accueil</h2>

    <p v-if="loadError" class="text-danger">{{ loadError }}</p>

    <form v-else class="d-flex flex-column gap-3" @submit.prevent="edit">
      <div>
        <label for="event-title" class="form-label">Titre</label>
        <input id="event-title" v-model="title" class="form-control" required maxlength="100">
      </div>

      <div>
        <p class="form-label">Présentation</p>
        <HtmlEditor v-model="presentation" />
      </div>

      <p v-if="validationError" class="text-danger mb-0">{{ validationError }}</p>
      <p v-else-if="editError" class="text-danger mb-0">{{ editError }}</p>
      <p v-else-if="info" class="text-success mb-0">{{ info }}</p>

      <button type="submit" class="btn btn-success align-self-start">Enregistrer</button>
    </form>
  </div>
</template>
<style scoped>

</style>