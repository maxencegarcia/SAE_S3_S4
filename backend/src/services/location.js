const db = require("../config/db")
const HttpError = require("../utils/http-error")
const { withTransaction, mapSqlErrors } = require("../utils/database")
const { parseString, parseInteger, requireChanges } = require("../utils/validate")

const SELECT_LOCATIONS = `
    SELECT l.id, l.name, p.user_id AS providerId, p.name AS providerName, p.image AS providerImage
    FROM locations l
    LEFT JOIN providers p ON p.location_id = l.id`

// provider vaut null si l'emplacement est libre
function toLocation({ id, name, providerId, providerName, providerImage }) {
    return { id, name, provider: providerId ? { userId: providerId, name: providerName, image: providerImage } : null }
}

async function getLocations() {
    const [rows] = await db.execute(`${SELECT_LOCATIONS} ORDER BY l.id`)
    return rows.map(toLocation)
}

async function getLocationById(id) {
    const [rows] = await db.execute(`${SELECT_LOCATIONS} WHERE l.id = ?`, [id])
    if (!rows[0])
        throw new HttpError(404, "EMPLACEMENT_INTROUVABLE", `Aucun emplacement portant l'id ${id}`)
    return toLocation(rows[0])
}

// providerId place un prestataire (en le retirant de son ancien emplacement) et null libere l'emplacement
async function updateLocation(id, body) {
    await getLocationById(id)

    const changes = {}
    if (body.name !== undefined) changes.name = parseString(body.name, "name", 100)
    if (body.providerId !== undefined)
        changes.providerId = body.providerId === null ? null : parseInteger(body.providerId, "providerId", 1)
    requireChanges(changes)

    await withTransaction(async connection => {
        if (changes.name !== undefined)
            await connection.execute("UPDATE locations SET name = ? WHERE id = ?", [changes.name, id])

        if (changes.providerId === null)
            await connection.execute("UPDATE providers SET location_id = NULL WHERE location_id = ?", [id])
        else if (changes.providerId !== undefined) {
            const [result] = await mapSqlErrors(
                connection.execute("UPDATE providers SET location_id = ? WHERE user_id = ?", [id, changes.providerId]),
                { ER_DUP_ENTRY: new HttpError(409, "EMPLACEMENT_OCCUPE", "Un autre prestataire est deja associe a cet emplacement") })
            if (result.affectedRows === 0)
                throw new HttpError(404, "PRESTATAIRE_INTROUVABLE", `Aucun prestataire portant l'id ${changes.providerId}`)
        }
    })
    return getLocationById(id)
}

module.exports = { getLocations, getLocationById, updateLocation }