import { ref, watch } from 'vue'
import { charger } from './usersDatas.js'

// tickets that can be bought (later: loaded from the database)
export const billets = [
    { id: 1, nom: 'Billet standard', prix: 15, description: "Accès à toutes les prestations de l'événement." },
    { id: 2, nom: 'Billet VIP', prix: 40, description: "Accès prioritaire aux prestations et espace réservé." }
]

// cart: list of { idBillet, quantite }
export const panier = ref(charger('panier', []))
// finished purchases
export const commandes = ref(charger('commandes', []))
// mails "sent" to buyers (the real sending will be done by the api)
export const mailsEnvoyes = ref(charger('mailsEnvoyes', []))

// keep everything in the local storage, like the other data files
watch(panier, (v) => localStorage.setItem('panier', JSON.stringify(v)), { deep: true })
watch(commandes, (v) => localStorage.setItem('commandes', JSON.stringify(v)), { deep: true })
watch(mailsEnvoyes, (v) => localStorage.setItem('mailsEnvoyes', JSON.stringify(v)), { deep: true })
