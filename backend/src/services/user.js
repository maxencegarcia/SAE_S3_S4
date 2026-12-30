const bcrypt = require("bcrypt")
const db = require("../config/db")
const HttpError = require("../utils/http-error")
const { mapSqlErrors } = require("../utils/database")
const { parseString, parseEmail, parsePassword, requireChanges } = require("../utils/validate")
const { deleteUserSessions } = require("./session")

const SALT_ROUNDS = 10

function duplicateUser() {
    return { ER_DUP_ENTRY: new HttpError(409, "COMPTE_EXISTANT", "Ce login ou cet email est deja utilise") }
}

function requireSelfOrOrganizer(id, user) {
    if (user.role !== "organizer" && user.id !== id)
        throw new HttpError(403, "ACCES_REFUSE", "Acces refuse")
}

async function getUsers() {
    const [rows] = await db.execute("SELECT id, login, email, role, status FROM users ORDER BY id")
    return rows
}

async function getUserById(id, currentUser) {
    requireSelfOrOrganizer(id, currentUser)
    const [rows] = await db.execute("SELECT id, login, email, role, status FROM users WHERE id = ?", [id])
    if (!rows[0])
        throw new HttpError(404, "UTILISATEUR_INTROUVABLE", `Aucun utilisateur portant l'id ${id}`)
    return rows[0]
}

async function insertUser(connection, { login, password, email }, role) {
    const values = [parseString(login, "login", 50), await bcrypt.hash(parsePassword(password), SALT_ROUNDS), parseEmail(email), role]
    const [result] = await mapSqlErrors(
        connection.execute("INSERT INTO users (login, password, email, role) VALUES (?, ?, ?, ?)", values), duplicateUser())
    return result.insertId
}

async function register(body) {
    const id = await insertUser(db, body, "user")
    return getUserById(id, { id })
}

async function updateUser(id, body, currentUser) {
    await getUserById(id, currentUser)

    const changes = {}
    if (body.login !== undefined) changes.login = parseString(body.login, "login", 50)
    if (body.email !== undefined) changes.email = parseEmail(body.email)
    if (body.password !== undefined) changes.password = await bcrypt.hash(parsePassword(body.password), SALT_ROUNDS)
    requireChanges(changes)

    await mapSqlErrors(db.query("UPDATE users SET ? WHERE id = ?", [changes, id]), duplicateUser())
    return getUserById(id, currentUser)
}

// supprime par cascade la fiche presta, ses services et les reservations
async function deleteUser(id, currentUser) {
    await getUserById(id, currentUser)
    await db.execute("DELETE FROM users WHERE id = ?", [id])
    deleteUserSessions(id)
}

async function banUser(id, currentUser) {
    const user = await getUserById(id, currentUser)
    if (user.role === "organizer")
        throw new HttpError(403, "ACCES_REFUSE", "Un organisateur ne peut pas etre banni")
    if (user.status === "banned")
        throw new HttpError(409, "DEJA_BANNI", "Cet utilisateur est deja banni")

    await db.execute("UPDATE users SET status_before_ban = ?, status = 'banned' WHERE id = ?", [user.status, id])
    deleteUserSessions(id)
    return getUserById(id, currentUser)
}

async function unbanUser(id, currentUser) {
    const user = await getUserById(id, currentUser)
    if (user.status !== "banned")
        throw new HttpError(409, "NON_BANNI", "Cet utilisateur n'est pas banni")

    await db.execute(
        "UPDATE users SET status = COALESCE(status_before_ban, 'registered'), status_before_ban = NULL WHERE id = ?", [id])
    return getUserById(id, currentUser)
}

module.exports = { requireSelfOrOrganizer, getUsers, getUserById, insertUser, register, updateUser, deleteUser, banUser, unbanUser }
