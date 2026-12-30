const HttpError = require("../utils/http-error")
const { errorResponse } = require("../utils/response")

function notFound(req, res, next) {
    next(new HttpError(404, "ROUTE_INTROUVABLE", `Aucune route ${req.method} ${req.originalUrl.split("?")[0]}`))
}

// ne pas retirer next sinon express reconnait pas le gestionnaire d'erreurs
function errorHandler(err, req, res, next) {
    if (err instanceof HttpError)
        return res.status(err.status).json(errorResponse(err.status, err.message))

    if (err.status >= 400 && err.status < 500)
        return res.status(err.status).json(errorResponse(err.status, "Requete invalide"))

    console.error(err)
    res.status(500).json(errorResponse(500, "Erreur serveur"))
}

module.exports = { notFound, errorHandler }
