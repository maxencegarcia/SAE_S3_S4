// login


import {reactive, ref, watch} from "vue";

// exported so other data files can reuse it
export function charger(cle, parDefaut) {
    try {
        const sauvegarde = localStorage.getItem(cle)
        return sauvegarde ? JSON.parse(sauvegarde) : parDefaut
    } catch {
        return parDefaut
    }
}

export const utilisateurs = reactive(charger('utilisateurs', [
    {login: 'orga', password: 'mdp', id: '0', role: 'orga', email: 'orga@mail.com'},
    {login: 'orgaadmin', password: 'admin123', id: '2', role: 'orga', email: 'orga2@mail.com'},
    {login: 'presta', password: 'mdp', id: '1', role: 'presta', email: 'presta@mail.com'},
    {login: 'webdev', password: 'webdev123', id: '3', role: 'presta', email: 'presta2@mail.com'},
    {login: 'user', password: 'user', id: '3', role: 'user', email: 'user@mail.com'}
]))
export const pendingrequest  = ref([
    {login: 'prestapendingtest', password: 'mdp', id: '1', role: 'presta'},
    {login: 'presta2', password: 'mdp', id: '3', role: 'presta'}
]);
export const pendingprestation = ref( charger('pendingprestation',[
    {idevent: 101, nomprestataire: 'test', email: 'test@gmail.com', nom: 'philippe', type: 'test', date: '2026-12-12', creneau: '14:00-15:00', idEmplacement: 2, description: 'Un test', image:'null'},
    {idevent: 102, nomprestataire: 'test2', email: 'test2@gmail.com', nom: 'Gerrard', type: 'test', date: '2026-12-12', creneau: '14:00-15:00', idEmplacement: 2, description: 'Un deuxieme test', image:'null'},
]))
//verifier ici il y avait un prbleme d'id
// normalement j'ai verif et c'est bon mais je laisse le com au cas ou



// event page event logique



export const prestations = ref( charger('prestations', [
  {idevent: 1, nom: 'Test de jeu en Duo', type: 'test', image: 'Testjeuduo.jpeg', plan: 'plan_jeu_duo.png', description: 'Un test de jeu en duo pour voir si on est capables de coopérer… ou si on va surtout se gêner mutuellement', date_debut: '2026-12-12', date_fin: '2026-12-12',creneau: '14:00-15:00', idEmplacement: 2},
  {idevent: 2, nom: 'Battle d\'aura', type: 'concour', image: 'BattleAura.png', plan: 'plan_battle_aura.png', description: 'Affrontez-vous dans une battle d’aura où le style, le charisme et la présence feront toute la différence. Qui dominera la scène et repartira avec le plus d’aura ?', date_debut: '2026-12-12', date_fin: '2026-12-12',creneau: '12:00-13:00', idEmplacement: 1},
  {idevent: 3, nom: 'Game award', type: 'présentation', image: 'GA.jpg', plan: 'plan_game_award.png', description: 'Présentez et défendez vos jeux préférés lors d’une cérémonie inspirée des Game Awards. Découvrez les nominations, débattez des meilleurs jeux et élisez les grands gagnants !', date_debut: '2026-10-15', date_fin: '2026-10-15',creneau: '16:00-18:00', idEmplacement: 2}
]))


// liaison entre les 2

export const participe = [
    {id: 1, idevent: 1, statut: 'acceptée'},
    {id: 1, idevent: 2, statut: 'refusée'},
    {id: 3, idevent: 3, statut: 'en attente'},
]
const CLE_PENDING = 'pendingprestation'


export function sauvegarderUtilisateurs() {
    localStorage.setItem('utilisateurs', JSON.stringify(utilisateurs))
}

watch(pendingprestation, (v) => localStorage.setItem('pendingprestation', JSON.stringify(v)), { deep: true })
watch(prestations, (v) => localStorage.setItem('prestations', JSON.stringify(v)), { deep: true })