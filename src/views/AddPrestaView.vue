<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getEmplacements, ProposePrestation } from '../services/Localsource.prestation.service.js'

const router = useRouter()

const types = ['test', 'concour', 'présentation']
const creneaux = ['10:00-11:00', '11:00-12:00', '14:00-15:00', '15:00-16:00']
const emplacements = ref([])

const nom = ref('')
const type = ref('')
const date = ref('')
const nomprestataire = ref('')
const email = ref('')
const image = ref('')
const creneau = ref('')
const idEmplacement = ref('')
const erreur = ref('')
const description = ref('')

onMounted(async () => {
  const res = await getEmplacements()
  if (res.error) { erreur.value = res.datas; return }
  emplacements.value = res.datas
})

async function valider() {
  erreur.value = ''
  if (!nom.value || !type.value || !date.value || !creneau.value || !idEmplacement.value || !description.value) {
    erreur.value = 'Merci de remplir tous les champs'
    return
  }

  const res = await ProposePrestation({
    nomprestataire: nomprestataire.value,
    email: email.value,
    nom: nom.value,
    type: type.value,
    date: date.value,
    creneau: creneau.value,
    idEmplacement: idEmplacement.value,
    description: description.value,
    image: image.value
  })
  if (res.error) { erreur.value = res.datas; return }

  router.push('/')
}

//important sinon les fichier son trop gros et on risque de trop remplir le localhost
function resize(fichier, largeurMax = 600) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const ratio = Math.min(1, largeurMax / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = img.width * ratio
      canvas.height = img.height * ratio
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(img.src)
      resolve(canvas.toDataURL('image/jpeg', 0.7))
    }
    img.onerror = reject
    img.src = URL.createObjectURL(fichier)
  })
}

async function choisirImage(e) {
  const fichier = e.target.files[0]
  if (!fichier) return
  image.value = await resize(fichier)
}
</script>

<template>
  <div class="add-page">
    <h2>Ajouter une prestation</h2>
    <p v-if="erreur" style="color: red">{{ erreur }}</p>

    <form @submit.prevent="valider">
      <label>Votre Nom
        <input type="text" v-model="nomprestataire">
      </label>
      <label>Votre Email
        <input type="text" v-model="email">
      </label>
      <label>Nom de la prestation
        <input type="text" v-model="nom">
      </label>
      <label>Description
        <input type="text" v-model="description">
      </label>

      <label>Type
        <select v-model="type">
          <option disabled value="">-- choisir --</option>
          <option v-for="t in types" :key="t" :value="t">{{ t }}</option>
        </select>
      </label>

      <label>Date
        <input type="date" v-model="date">
      </label>

      <label>Créneau
        <select v-model="creneau">
          <option disabled value="">-- choisir --</option>
          <option v-for="c in creneaux" :key="c" :value="c">{{ c }}</option>
        </select>
      </label>

      <label>Emplacement
        <select v-model="idEmplacement">
          <option disabled value="">-- choisir --</option>
          <option v-for="e in emplacements" :key="e.id" :value="e.id">{{ e.nom }}</option>
        </select>
      </label>
      <label> L'image pour votre prestation (optionnel)
      <input type="file" id="filephoto" accept="image/*" @change="choisirImage"/>
      </label>
      <button type="submit">Valider</button>
      <router-link to="/">Annuler</router-link>
    </form>
  </div>
</template>

<style scoped>
.add-page {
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