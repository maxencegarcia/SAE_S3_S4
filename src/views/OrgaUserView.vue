<script setup>
import { utilisateurs } from "../data/usersDatas.js"
import {removePresta} from "../services/Localsource.prestation.service.js";
import UserService from "../services/user.service.js"
import {ref} from "vue";
function bannir(id) {
  UserService.RemoveUserAccountFromLocalSource(id)
  fermerPopup()
}
const userselected = ref(null)
function ouvrirPopup(id) {
  userselected.value = id
}

function fermerPopup() {
  userselected.value = null
}


</script>

<template>
  <section>
    <h2>utilisateurs</h2>
    <p v-if="!utilisateurs.length">Aucun utilisateurs pour le moment.</p>
    <article v-for="p in utilisateurs" :key="p.id">
      <article v-if="p.role !== 'orga'">
      <h3>Login : {{ p.login }} <small>id : ({{ p.id }})</small></h3>
      <p> Role : {{ p.role }}</p>
      <p>{{ p.email }}</p>
      <div class="actions">
        <button class="btn accepter" @click="ouvrirPopup(p.id)">bannir l'utilsateur</button>
      </div>
        <div v-if="userselected === p.id" class="overlay">
          <div class="popup">
            <span>êtes vous sur de vouloir bannir cet utilisateur ? </span>
            <div class="actions">
              <button class="btn accepter" @click="bannir(p.id)">bannir l'utilsateur</button>
              <button class="btn accepter" @click="fermerPopup">Annuler</button>
            </div>
          </div>
          </div>
      </article>
    </article>
  </section>
</template>
<style>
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




