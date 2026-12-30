<script setup>
import { onMounted, ref } from "vue";
import UserService from "../../services/user.service.js"
import { userRoles, userStatus } from "../../constants/data-constants.js";
import { isErrorResponse } from "../../utils/response.js";

const utilisateurs = ref([])
const erreur = ref('')
const userselected = ref(null)

async function chargerUtilisateurs() {
  const result = await UserService.getUsers()
  if (isErrorResponse(result)) {
    erreur.value = result.data
    return
  }
  utilisateurs.value = result.data.filter(u => u.role !== userRoles.ORGANIZER)
}

onMounted(chargerUtilisateurs)

async function bannir(id) {
  erreur.value = ''
  const result = await UserService.banUser(id)
  if (isErrorResponse(result)) {
    erreur.value = result.data
  }
  fermerPopup()
  await chargerUtilisateurs()
}

async function debannir(id) {
  erreur.value = ''
  const result = await UserService.unbanUser(id)
  if (isErrorResponse(result)) {
    erreur.value = result.data
  }
  await chargerUtilisateurs()
}

function ouvrirPopup(id) {
  userselected.value = id
}

function fermerPopup() {
  userselected.value = null
}
</script>

<template>
  <section>
    <h2>Utilisateurs</h2>
    <p v-if="erreur" style="color: red">{{ erreur }}</p>
    <p v-if="!utilisateurs.length">Aucun utilisateur pour le moment.</p>
    <article v-for="p in utilisateurs" :key="p.id">
      <h3>Login : {{ p.login }} <small>id : ({{ p.id }})</small></h3>
      <p>Rôle : {{ p.role }}</p>
      <p>{{ p.email }}</p>
      <p v-if="p.status === userStatus.BANNED" style="color: red">Compte banni</p>
      <div class="actions">
        <button v-if="p.status !== userStatus.BANNED" class="btn accepter" @click="ouvrirPopup(p.id)">Bannir l'utilisateur</button>
        <button v-else class="btn accepter" @click="debannir(p.id)">Débannir l'utilisateur</button>
      </div>
      <div v-if="userselected === p.id" class="overlay">
        <div class="popup">
          <span>Êtes-vous sûr de vouloir bannir cet utilisateur ? Son email ne pourra plus se connecter ni se réinscrire.</span>
          <div class="actions">
            <button class="btn accepter" @click="bannir(p.id)">Bannir l'utilisateur</button>
            <button class="btn accepter" @click="fermerPopup">Annuler</button>
          </div>
        </div>
      </div>
    </article>
  </section>
</template>

<style scoped>
section {
  display : flex;
  flex-direction: column;

  align-items: center;
  width: 100%;
  height: 100%;

}

h2, p {

  text-align: center;
}
.actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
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
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}
</style>

