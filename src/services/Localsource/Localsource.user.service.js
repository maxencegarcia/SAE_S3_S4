

import { users as dataUsers} from "../../data/users.js";
import {userRoles, userStatus} from "../../constants/data-constants.js";
import {errorResponse, okResponse} from "../../utils/response.js";


const users = [...dataUsers];


let CURRENT_USER_ID=users.length;

async function getUser() {
    return JSON.parse(localStorage.getItem('user') || 'null')
}

async function requireRole(role) {
    const user = await getUser();
    return user?.role === role ? okResponse(user) : errorResponse(403, "Accès refusé");
}

async function login(login, password) {
    const user = users.find(u => u.login === login);

    if (!user || user.password !== password)
        return errorResponse(401, 'Login ou mot de passe incorrect');

    const session = { id: user.id, login: user.login, role: user.role, sessionId: crypto.randomUUID() };
    return okResponse(session);
}

export function createUser({ login, password, email, role, status }) {
    if (!login || !email || !role || !status)
        return errorResponse(400, 'Tous les champs sont obligatoires');

    if (!Object.values(userRoles).includes(role))
        return errorResponse(400, 'Rôle invalide');

    if (!Object.values(userStatus).includes(status))
        return errorResponse(400, 'Statut invalide');

    if (users.some(u => u.login === login))
        return errorResponse(409, 'Ce login est déjà utilisé');

    const user = { id: ++CURRENT_USER_ID, login, password, email, role, status };
    users.push(user);

    return okResponse({ id: user.id, login, email, role, status });
}


export default {
    requireRole, getUser, createUser, login
}