const bcrypt = require("bcrypt")
const db = require("../config/db")
const HttpError = require("../utils/http-error")
const { createSession } = require("./session")

async function login(login, password) {
    if (typeof login !== "string" || typeof password !== "string" || !login || !password)
        throw new HttpError(400, "CHAMPS_MANQUANTS", "Le login et le mot de passe sont obligatoires")

    const [rows] = await db.execute("SELECT id, login, password, role, status FROM users WHERE login = ?", [login])
    const account = rows[0]

    if (!account || !(await bcrypt.compare(password, account.password)))
        throw new HttpError(401, "IDENTIFIANTS_INCORRECTS", "Login ou mot de passe incorrect")

    if (account.status === "banned")
        throw new HttpError(403, "COMPTE_BANNI", "Ce compte a ete banni")
    if (account.status !== "registered")
        throw new HttpError(403, "COMPTE_NON_ACTIF", "Ce compte n'est pas actif")

    const user = { id: account.id, login: account.login, role: account.role }
    return { ...user, sessionId: createSession(user) }
}



module.exports = { login }
