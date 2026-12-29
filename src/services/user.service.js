import LocalSource from "./Localsource/Localsource.user.service.js";
import { errorResponse } from "../utils/response.js";
import TicketService from "./ticket.service.js";

// Les vues n'appellent que ce fichier : au S4, seules les fonctions *FromLocalSource
// seront remplacées par des appels à l'API.

async function callService(serviceCall, errorMessage) {
    try {
        return await serviceCall();
    } catch (err) {
        console.error(err);
        return errorResponse(500, errorMessage);
    }
}

async function login(login, password) {
    return callService(() => LocalSource.login(login, password),
        "Erreur lors de la vérification du login et du mot de passe");
}

async function logout() {
    const result = await callService(() => LocalSource.logout(),
        "Erreur lors de la déconnexion");
    // the cart lives in the browser (even with the api), so it is emptied here
    TicketService.clearCartFromLocalSource();
    return result;
}

async function register({ login, password, email }) {
    return callService(() => LocalSource.register({ login, password, email }),
        "Erreur lors de la création du compte");
}

async function getUsers() {
    return callService(() => LocalSource.getUsers(),
        "Erreur lors de la lecture des utilisateurs");
}

async function removeUserAccount(id) {
    return callService(() => LocalSource.removeUserAccount(id),
        "Erreur lors de la suppression du compte");
}

async function getCurrentUser() {
    return callService(() => LocalSource.getCurrentUser(),
        "Erreur lors de la lecture de la session");
}

async function banUser(id) {
    return callService(() => LocalSource.banUser(id),
        "Erreur lors du bannissement");
}

async function unbanUser(id) {
    return callService(() => LocalSource.unbanUser(id),
        "Erreur lors du débannissement");
}

async function modifyAccount(id, { login, password, email }) {
    return callService(() => LocalSource.modifyAccount(id, { login, password, email }),
        "Erreur lors de la modification du compte");
}

export default {
    login, logout, register, getUsers, removeUserAccount, modifyAccount, getCurrentUser, banUser, unbanUser
}

