const HttpError = require("./http-error")

function parseId(value) {
    const id = Number(value)
    if (!Number.isInteger(id) || id <= 0)
        throw new HttpError(400, "ID_INVALIDE", "Identifiant invalide")
    return id
}

module.exports = parseId
