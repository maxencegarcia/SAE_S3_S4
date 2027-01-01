const db = require("../config/db")
const {requireOwnerOrOrganizer, isAccessibleOffering} = require("./offering-access");
const HttpError = require("../utils/http-error");
const {userRoles} = require("../utils/constants");
const {parseString, parseOptionalString, parseBoolean, invalid, MAX_TEXT, valueOr} = require("../utils/validate");

const OFFERING_TYPES = ["timeSlot", "guestBook", "physicalVisitsCount"]

function parseType(type) {
    if (!OFFERING_TYPES.includes(type))
        throw invalid(`Le champ type doit valoir ${OFFERING_TYPES.join(", ")}`)
    return type
}

async function getOfferingById(id, user) {
    const [rows] = await db.execute(`SELECT id, provider_id as userId, type, name, image, description, is_public as isPublic, is_active as isActive
                   FROM offerings WHERE id = ? `, [id]);
    const offering = rows[0];

    if (!offering)
        throw new HttpError(404, "PRESTATION_INTROUVABLE", `Aucun service portant l'id ${id}`)

    if (!isAccessibleOffering(offering, user))
        throw new HttpError(403, "ACCES_REFUSE", "Ce service n'est pas public")

    return offering

}

async function getOfferings(user) {
    let [rows] = await db.execute(`SELECT id, provider_id as userId, type, name, image, description, is_public as isPublic, is_active as isActive
                   FROM offerings `);
    rows = rows.filter( r => isAccessibleOffering(r, user));
    return rows;
}

async function createOffering({ type, name, image, description, isPublic = false, isActive = false }, user) {
    if (user.role !== userRoles.PROVIDER)
        throw new HttpError(403, "PRESTATAIRE_NECESSAIRE","Vous devez être prestataire pour créer un service");

    const values = [
        user.id,
        parseType(type),
        parseString(name, "name", 100),
        parseOptionalString(image, "image", 255),
        parseOptionalString(description, "description", MAX_TEXT),
        parseBoolean(isPublic, "isPublic"),
        parseBoolean(isActive, "isActive")
    ]

    const [result] = await db.execute(
        `INSERT INTO offerings (provider_id, type, name, image, description, is_public, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        values)

    return await getOfferingById(result.insertId, user)
}

async function updateOffering(id, {name, image, description, isActive, isPublic}, user) {

    const offering = await getOfferingById(id,user);
    requireOwnerOrOrganizer(offering, user)
    const params = [
        parseString(valueOr(name, offering.name), "name", 100),
        parseOptionalString(valueOr(image, offering.image), "image", 255),
        parseOptionalString(valueOr(description, offering.description), "description", MAX_TEXT),
        parseBoolean(valueOr(isActive, Boolean(offering.isActive)), "isActive"),
        parseBoolean(valueOr(isPublic, Boolean(offering.isPublic)), "isPublic"),
        id
    ]

    await db.execute(` UPDATE offerings SET name=?, image=?, description=?, is_active = ?, is_public = ?
                                        WHERE id = ?`, params);
    return await getOfferingById(id, user);
}

async function deleteOffering(id, user) {
    const offering = await getOfferingById(id,user);
    requireOwnerOrOrganizer(offering, user)

    // TODO handler based on offering type
}

module.exports = {getOfferingById,getOfferings, createOffering, updateOffering}


