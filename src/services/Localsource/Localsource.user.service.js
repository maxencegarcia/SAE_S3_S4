import { users, saveUsers } from "../../data/users.js";
import router from "../../router/index.js";
import { okResponse, errorResponse } from "../../utils/response.js";

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('user') || 'null')
}

function requireRole(role) {
    const user = getCurrentUser()
    if (!user || user.role !== role) {
        return null
    }
    return user
}

function getUsers() {
    return okResponse(users)
}

function checkCorrectPassword(login, password) {
    const error_res = errorResponse(404, "Login inexistant ou mot de passe incorrect")
    const utilisateur = users.find(u => u.login === login)
    if (!utilisateur) return error_res
    return utilisateur.password === password
        ? okResponse({id: utilisateur.id, login: utilisateur.login, role: utilisateur.role})
        : error_res
}

function searchUser(login) {
    if (users.some(u => u.login === login)) {
        return okResponse("Login déja existant")
    }
    return errorResponse(404, "Utilisateur inexistant")
}

// crée un compte ; refuse les doublons de login ou d'email
function checkUser(login, password, email, role, redirect = "1") {
    if (users.some(u => u.login === login || u.email === email)) {
        return errorResponse(409, "Login ou email deja existant impossible de creer des doublon")
    }

    const id = users.reduce((max, u) => Math.max(max, Number(u.id)), 0) + 1
    users.push({login, password, id, role, email, status: 'registered'})
    saveUsers()

    if (redirect === "1") {
        router.push('/login')
    }
    return okResponse("login disponible")
}

function removeUserAccount(id) {
    const index = users.findIndex(u => String(u.id) === String(id))
    if (index > -1) {
        users.splice(index, 1)
        saveUsers()
    }
    return okResponse("Compte supprimé")
}

// un champ vide ou undefined n'est pas modifié
function ModifyAccount(id, login, password, email) {
    const user = users.find(u => String(u.id) === String(id))
    if (!user) return errorResponse(404, "Utilisateur inexistant")

    if (login !== '' && login !== undefined) user.login = login
    if (password !== '' && password !== undefined) user.password = password
    if (email !== '' && email !== undefined) user.email = email
    saveUsers()
    return okResponse({id: user.id, login: user.login, role: user.role})
}

function createPendingProvider(name, email) {
    const id = users.reduce((max, u) => Math.max(max, Number(u.id)), 0) + 1
    users.push({id, name, email})
}

export default {
    getUser: checkCorrectPassword, getUsers, getCurrentUser, searchUser, checkUser,
    removeUserAccount, ModifyAccount, requireRole, createPendingProvider
}
