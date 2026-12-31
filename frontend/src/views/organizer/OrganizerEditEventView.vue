<script setup>
import {onMounted, ref} from "vue";
import eventService from "../../services/event.service.js";
import {isErrorResponse} from "../../utils/response.js";
import HtmlEditor from "../../components/HtmlEditor.vue";

const title = ref("");
const presentation = ref("");
const titleEn = ref("");
const presentationEn = ref("");

const info = ref("");

const loadError = ref("")
const editError = ref("");
const validationError = ref("");

function fillForm(event) {
  title.value = event.title;
  presentation.value = event.presentation;
  titleEn.value = event.titleEn ?? "";
  presentationEn.value = event.presentationEn ?? "";
}

onMounted(async function() {
  const eventResponse = await eventService.getEvent();
  if (isErrorResponse(eventResponse)) {
    loadError.value = eventResponse.data;
    return;
  }

  const event = eventResponse.data;
  fillForm(event);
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

  const editResponse = await eventService.editEvent({
    title: title.value,
    presentation: presentation.value,
    titleEn: titleEn.value,
    presentationEn: presentationEn.value
  });
  if (isErrorResponse(editResponse)) {
    editError.value = editResponse.data;
    return;
  }

  const event = editResponse.data;
  fillForm(event);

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

      <h3>Version anglaise (facultative)</h3>
      <p class="text-muted">Un champ laissé vide s'affiche en français pour les visiteurs anglophones.</p>

      <div>
        <label for="event-title-en" class="form-label">Titre en anglais</label>
        <input id="event-title-en" v-model="titleEn" class="form-control" maxlength="100">
      </div>

      <div>
        <p class="form-label">Présentation en anglais</p>
        <HtmlEditor v-model="presentationEn" />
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