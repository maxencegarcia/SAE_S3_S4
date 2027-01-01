const HttpError = require("./http-error")

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Le fuseau est obligatoire (Z ou +01:00), sinon la date dépendrait du serveur
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/
const MAX_INT = 2147483647
const MAX_TEXT = 20000

function invalid(message) {
    return new HttpError(400, "CHAMP_INVALIDE", message)
}

function parseString(value, name, max) {
    if (typeof value !== "string" || !value.trim())
        throw invalid(`Le champ ${name} est obligatoire`)
    if (value.trim().length > max)
        throw invalid(`Le champ ${name} ne doit pas dépasser ${max} caractères`)
    return value.trim()
}

// Champ facultatif : absent, null ou vide donnent null
function parseOptionalString(value, name, max) {
    if (value === undefined || value === null || value === "")
        return null
    return parseString(value, name, max)
}

function parseInteger(value, name, min, max = MAX_INT) {
    if (!Number.isInteger(value) || value < min || value > max)
        throw invalid(`Le champ ${name} doit être un entier ${max === MAX_INT ? `supérieur ou égal à ${min}` : `compris entre ${min} et ${max}`}`)
    return value
}

function parseBoolean(value, name) {
    if (typeof value !== "boolean")
        throw invalid(`Le champ ${name} doit être un booléen`)
    return value
}

function parseDate(value, name) {
    const date = new Date(value)
    if (typeof value !== "string" || !DATE_REGEX.test(value) || Number.isNaN(date.getTime()))
        throw invalid(`Le champ ${name} doit être une date ISO avec fuseau, ex. 2026-12-12T09:00:00Z`)
    date.setMilliseconds(0) // précision des colonnes DATETIME
    return date
}

function parseEmail(value) {
    const email = parseString(value, "email", 255)
    if (!EMAIL_REGEX.test(email))
        throw invalid("Adresse email invalide")
    return email
}

// bcrypt ignore tout ce qui dépasse 72 octets
function parsePassword(value) {
    if (typeof value !== "string" || !value || Buffer.byteLength(value) > 72)
        throw invalid("Le mot de passe est obligatoire et ne doit pas dépasser 72 octets")
    return value
}

function parseIdList(value, name) {
    if (!Array.isArray(value) || !value.every(id => Number.isInteger(id) && id > 0))
        throw invalid(`Le champ ${name} doit être une liste d'identifiants`)
    return [...new Set(value)]
}

function requireChanges(changes) {
    if (Object.keys(changes).length === 0)
        throw new HttpError(400, "AUCUNE_MODIFICATION", "Aucun champ à modifier")
}

function valueOr(value, defaultValue) {
    return value!==undefined ? value : defaultValue;
}

module.exports = {
    MAX_TEXT, invalid, parseString, parseOptionalString, parseInteger, parseBoolean, parseDate,
    parseEmail, parsePassword, parseIdList, requireChanges, valueOr
}
