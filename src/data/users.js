import { reactive } from "vue";
import { userRoles, userStatus } from "../constants/data-constants.js";

// Clé du localStorage où les comptes sont sauvegardés.
// Elle a changé avec le passage aux constantes de rôles : les anciennes sauvegardes
// (clé 'utilisateurs', rôles 'orga'/'presta') sont ignorées.
const STORAGE_KEY = 'users';

// lit une valeur dans le localStorage (ou renvoie la valeur par défaut)
export function load(key, defaultValue) {
    try {
        const saved = localStorage.getItem(key)
        return saved ? JSON.parse(saved) : defaultValue
    } catch {
        return defaultValue
    }
}

export const users = reactive(load(STORAGE_KEY, [
    {login: 'orga', password: 'mdp', id: 0, role: userRoles.ORGANIZER, email: 'organisateur@mail.com', status: userStatus.REGISTERED},
    {login: 'orgaadmin', password: 'admin123', id: 2, role: userRoles.ORGANIZER, email: 'orgaadmin@mail.com', status: userStatus.REGISTERED},
    {login: 'presta', password: 'mdp', id: 1, role: userRoles.PROVIDER, email: 'presta@mail.com', status: userStatus.REGISTERED},
    {login: 'webdev', password: 'webdev123', id: 3, role: userRoles.PROVIDER, email: 'webdev@mail.com', status: userStatus.REGISTERED},
    {login: 'user', password: 'user', id: 4, role: userRoles.USER, email: 'user@mail.com', status: userStatus.REGISTERED}
]))

// sauvegarde la liste des utilisateurs (les comptes créés survivent au rechargement)
export function saveUsers() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users))
}

export const participations = [
    { id: 1, providerId: 1, locationId: 2, start: null, end: null },
    { id: 2, providerId: 3, locationId: 1, start: '2026-12-12T14:00', end: '2026-12-12T15:00' }
]
