const db = require("../config/db")
const HttpError = require("../utils/http-error")
const { withTransaction, mapSqlErrors } = require("../utils/database")
const { MAX_TEXT, parseString, parseOptionalString, parseInteger, requireChanges } = require("../utils/validate")
const { insertUser, requireSelfOrOrganizer } = require("./user")
const { deleteUserSessions } = require("./session")

const SELECT_PROVIDERS = `
    SELECT p.user_id AS userId, p.name, p.image, p.presentation, p.location_id AS locationId
    FROM providers p
    JOIN users u ON u.id = p.user_id
    WHERE u.status = 'registered'`

async function getProviders() {
    const [rows] = await db.execute(`${SELECT_PROVIDERS} ORDER BY p.name`)
    return rows
}

async function getProviderById(id) {
    const [rows] = await db.execute(`${SELECT_PROVIDERS} AND p.user_id = ?`, [id])
    if (!rows[0])
        throw new HttpError(404, "PRESTATAIRE_INTROUVABLE", `Aucun prestataire portant l'id ${id}`)
    return rows[0]
}

async function createProvider(body) {
    const values = [
        parseString(body.name, "name", 100),
        parseOptionalString(body.image, "image", 255),
        parseOptionalString(body.presentation, "presentation", MAX_TEXT),
        body.locationId == null ? null : parseInteger(body.locationId, "locationId", 1)
    ]

    const id = await withTransaction(async connection => {
        const userId = await insertUser(connection, body, "provider")
        await mapSqlErrors(
            connection.execute("INSERT INTO providers (user_id, name, image, presentation, location_id) VALUES (?, ?, ?, ?, ?)", [userId, ...values]),
            {
                ER_DUP_ENTRY: new HttpError(409, "EMPLACEMENT_OCCUPE", "Un prestataire est deja associe a cet emplacement"),
                ER_NO_REFERENCED_ROW_2: new HttpError(404, "EMPLACEMENT_INTROUVABLE", "Aucun emplacement portant cet id")
            })
        return userId
    })
    return getProviderById(id)
}

async function updateProvider(id, body, user) {
    requireSelfOrOrganizer(id, user)
    await getProviderById(id)

    const changes = {}
    if (body.name !== undefined) changes.name = parseString(body.name, "name", 100)
    if (body.image !== undefined) changes.image = parseOptionalString(body.image, "image", 255)
    if (body.presentation !== undefined) changes.presentation = parseOptionalString(body.presentation, "presentation", MAX_TEXT)
    requireChanges(changes)

    await db.query("UPDATE providers SET ? WHERE user_id = ?", [changes, id])
    return getProviderById(id)
}

// supprime aussi la fiche et les services en cascade
async function deleteProvider(id) {
    const [result] = await db.execute("DELETE FROM users WHERE id = ? AND role = 'provider'", [id])
    if (result.affectedRows === 0)
        throw new HttpError(404, "PRESTATAIRE_INTROUVABLE", `Aucun prestataire portant l'id ${id}`)
    deleteUserSessions(id)
}

module.exports = { getProviders, getProviderById, createProvider, updateProvider, deleteProvider }
