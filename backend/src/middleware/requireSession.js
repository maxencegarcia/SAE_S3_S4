const HttpError = require("../utils/http-error")
const { getSessionUser } = require("../services/session")

// verifie la presence de ?session=... dans l'url puis que cette session a bien ete creee par le login
// l'utilisateur connecte est ensuite dispo dans req.user
function requireSession(req, res, next) {
    if (!req.query.session)
        throw new HttpError(401, "SESSION_MANQUANTE", "Session manquante")

    const user = getSessionUser(req.query.session)
    if (!user)
        throw new HttpError(401, "SESSION_INVALIDE", "Session invalide ou expiree")

    req.user = user
    next()
}

// pour les routes publiques qui en montrent plus a un utilisateur connecte
function optionalSession(req, res, next) {
    if (!req.query.session)
        return next()
    requireSession(req, res, next)
}

module.exports = { requireSession, optionalSession }
