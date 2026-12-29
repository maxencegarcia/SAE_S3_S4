import { userRoles, userStatus } from "../constants/data-constants.js";

export const users = [
    // Organisateurs
    {id: 1, login: 'orga', password: 'mdp', role: userRoles.ORGANIZER, email: 'organisateur@mail.com', status: userStatus.REGISTERED},
    {id: 2, login: 'orgaadmin', password: 'admin123', role: userRoles.ORGANIZER, email: 'orgaadmin@mail.com', status: userStatus.REGISTERED},

    {id: 3, login: 'presta', password: 'mdp', role: userRoles.PROVIDER, email: 'presta@mail.com', status: userStatus.REGISTERED},
    {id: 4, login: 'webdev', password: 'webdev123', role: userRoles.PROVIDER, email: 'webdev@mail.com', status: userStatus.REGISTERED},
    {id: 5, login: 'pixelbar', password: 'pixel123', role: userRoles.PROVIDER, email: 'contact@pixelbar.fr', status: userStatus.REGISTERED},
    {id: 6, login: 'retrozone', password: 'retro123', role: userRoles.PROVIDER, email: 'hello@retrozone.fr', status: userStatus.REGISTERED},
    {id: 7, login: 'auraclub', password: 'aura123', role: userRoles.PROVIDER, email: 'team@auraclub.fr', status: userStatus.REGISTERED},

    {id: 8, login: 'nouveaustudio', password: 'studio123', role: userRoles.PROVIDER, email: 'nouveau@studio.fr', status: userStatus.PENDING},

    {id: 9, login: 'user', password: 'user', role: userRoles.USER, email: 'user@mail.com', status: userStatus.REGISTERED},
    {id: 10, login: 'lea', password: 'lea123', role: userRoles.USER, email: 'lea@mail.com', status: userStatus.REGISTERED}
]

// Adresses email bannies (en minuscules) : elles ne peuvent ni se connecter ni se réinscrire
export const bannedEmails = []

export const participations = [
    { id: 1, providerId: 3, locationId: 2, start: null, end: null },
    { id: 2, providerId: 4, locationId: 3, start: null, end: null },
    { id: 3, providerId: 5, locationId: 4, start: null, end: null },
    { id: 4, providerId: 7, locationId: 1, start: '2026-12-12T12:00', end: '2026-12-12T18:00' }
]

