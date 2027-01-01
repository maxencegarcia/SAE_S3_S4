import { users as dataUsers, bannedEmails as dataBannedEmails } from "../../data/users.js";
import { userRoles, userStatus } from "../../constants/data-constants.js";
import { errorResponse, isErrorResponse, okResponse } from "../../utils/response.js";
import { loadFromLocalStorage, saveToLocalStorage, storageKeys } from "../../utils/storage.js";
import { t } from '../../i18n/index.js'

const users = loadFromLocalStorage(storageKeys.USERS, dataUsers);
const bannedEmails = loadFromLocalStorage(storageKeys.BANNED_EMAILS, dataBannedEmails);

function saveBannedEmails() {
    saveToLocalStorage(storageKeys.BANNED_EMAILS, bannedEmails);
}

// Comparaison insensible à la casse et aux espaces pour qu'on ne contourne pas le ban avec "Mail@X.com"
function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
}

function isEmailBanned(email) {
    return bannedEmails.includes(normalizeEmail(email));
}

// Un compte est banni si son statut l'indique OU si son email est dans la liste
function isUserBanned(user) {
    return user.status === userStatus.BANNED || isEmailBanned(user.email);
}

function saveUsers() {
    saveToLocalStorage(storageKeys.USERS, users);
}

function nextUserId() {
    return users.reduce((max, u) => Math.max(max, Number(u.id)), 0) + 1
}

export function internalGetCurrentUser() {
    const session = JSON.parse(localStorage.getItem(storageKeys.SESSION) || 'null');
    if (!session)
        return null;

    const account = users.find(u => String(u.id) === String(session.id) && u.role === session.role);
    if (!account || isUserBanned(account)) {
        localStorage.removeItem('user');
        return null;
    }
    return { ...session };
}

// Simule la lecture de la session par le serveur
async function getCurrentUser() {
    const session = JSON.parse(localStorage.getItem('user') || 'null')
    if (!session)
        return errorResponse(401, t('errors.notConnected'));


    const account = users.find(u => String(u.id) === String(session.id) && u.role === session.role);
    if (!account)
        return errorResponse(401, t('errors.notConnected'));

    if (isUserBanned(account)) {
        localStorage.removeItem('user')
        return errorResponse(401, t('errors.sessionExpired'));
    }
    return okResponse({ ...session });
}

async function requireRole(role) {
    const response = await getCurrentUser();
    if (isErrorResponse(response)) {
        return response;
    }
    const user = response.data;
    return user?.role === role ? okResponse(user) : errorResponse(403, t('errors.accessDenied'));
}

// L'utilisateur connecté peut agir sur son propre compte, l'organisateur sur tous
export async function requireSelfOrOrganizer(id) {
    const response = await getCurrentUser();
    if (isErrorResponse(response))
        return response;
    const user = response.data;
    if (user.role !== userRoles.ORGANIZER && String(user.id) !== String(id))
        return errorResponse(403, t('errors.accessDenied'));
    return response;
}

async function login(login, password) {
    const user = users.find(u => u.login === login);

    if (!user || user.password !== password)
        return errorResponse(401, t('errors.badCredentials'));

    if (isUserBanned(user))
        return errorResponse(403, t('errors.accountBanned'));

    const session = { id: user.id, login: user.login, role: user.role, sessionId: crypto.randomUUID() };
    return okResponse(session);
}

// Fonction interne : utilisée par les autres services de la source locale
function getUserById(id) {
    const user = users.find(u => String(u.id) === String(id));
    return user ? { ...user } : null;
}

// simulates the end of the session on the server side
async function logout() {
    localStorage.removeItem('user')
    return okResponse(null)
}

async function getUsers() {
    const authorization = await requireRole(userRoles.ORGANIZER);
    if (isErrorResponse(authorization))
        return authorization;

    return okResponse(users.map(({ password, ...user }) => ({ ...user })));
}

// Fonction interne : utilisée par les autres services de la source locale
function createUser({ login, password, email, role, status }) {
    if (!login || !email || !role || !status)
        return errorResponse(400, t('errors.allFieldsRequired'));

    if (!Object.values(userRoles).includes(role))
        return errorResponse(400, t('errors.invalidRole'));

    if (!Object.values(userStatus).includes(status))
        return errorResponse(400, t('errors.invalidStatus'));

    if (isEmailBanned(email))
        return errorResponse(403, t('errors.emailBanned'));

    if (users.some(u => u.login === login || u.email === email))
        return errorResponse(409, t('errors.loginOrEmailTaken'));

    const user = { id: nextUserId(), login, password, email, role, status };
    users.push(user);
    saveUsers();

    return okResponse({ id: user.id, login, email, role, status });
}

// Inscription publique : uniquement des utilisateurs « public enregistré »
async function register({ login, password, email }) {
    if (!password)
        return errorResponse(400, t('errors.allFieldsRequired'));

    return createUser({ login, password, email, role: userRoles.USER, status: userStatus.REGISTERED });
}

async function removeUserAccount(id) {
    const authorization = await requireSelfOrOrganizer(id);
    if (isErrorResponse(authorization))
        return authorization;

    const index = users.findIndex(u => String(u.id) === String(id));
    if (index === -1)
        return errorResponse(404, t('errors.userNotFound'));

    users.splice(index, 1);
    saveUsers();
    return okResponse({ id });
}

// Un champ vide ou undefined n'est pas modifié
async function modifyAccount(id, { login, password, email }) {
    const authorization = await requireSelfOrOrganizer(id);
    if (isErrorResponse(authorization))
        return authorization;

    const user = users.find(u => String(u.id) === String(id));
    if (!user)
        return errorResponse(404, t('errors.userNotFound'));

    if (email && isEmailBanned(email))
        return errorResponse(403, t('errors.emailBanned'));
    if (login && users.some(u => u.login === login && u.id !== user.id))
        return errorResponse(409, t('errors.loginTaken'));
    if (email && users.some(u => u.email === email && u.id !== user.id))
        return errorResponse(409, t('errors.emailTaken'));

    if (login) user.login = login;
    if (password) user.password = password;
    if (email) user.email = email;
    saveUsers();

    return okResponse({ id: user.id, login: user.login, email: user.email, role: user.role });
}


// Bannir : le compte est conservé (statut "banned") et son email est ajouté à la liste noire.
// Le compte reste donc en base, ce qui permet de le débannir.
async function banUser(id) {
    const authorization = await requireRole(userRoles.ORGANIZER);
    if (isErrorResponse(authorization))
        return authorization;

    const user = users.find(u => String(u.id) === String(id));
    if (!user)
        return errorResponse(404, t('errors.userNotFound'));
    if (user.role === userRoles.ORGANIZER)
        return errorResponse(403, "Un organisateur ne peut pas être banni");
    if (user.status === userStatus.BANNED)
        return errorResponse(409, "Cet utilisateur est déjà banni");

    user.statusBeforeBan = user.status;
    user.status = userStatus.BANNED;
    const email = normalizeEmail(user.email);
    if (!bannedEmails.includes(email))
        bannedEmails.push(email);

    saveUsers();
    saveBannedEmails();
    return okResponse({ id: user.id, status: user.status });
}

// Débannir : le statut d'avant le ban est restauré et l'email sort de la liste noire
async function unbanUser(id) {
    const authorization = await requireRole(userRoles.ORGANIZER);
    if (isErrorResponse(authorization))
        return authorization;

    const user = users.find(u => String(u.id) === String(id));
    if (!user)
        return errorResponse(404, t('errors.userNotFound'));
    if (!isUserBanned(user))
        return errorResponse(409, "Cet utilisateur n'est pas banni");

    user.status = user.statusBeforeBan || userStatus.REGISTERED;
    delete user.statusBeforeBan;

    const index = bannedEmails.indexOf(normalizeEmail(user.email));
    if (index !== -1)
        bannedEmails.splice(index, 1);

    saveUsers();
    saveBannedEmails();
    return okResponse({ id: user.id, status: user.status });
}

export default {
    getCurrentUser, requireRole, login, logout, getUsers, getUserById, createUser, register, removeUserAccount, modifyAccount,
    banUser, unbanUser, requireSelfOrOrganizer
}

