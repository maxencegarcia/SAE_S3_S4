const db = require("../config/db")
const HttpError = require("../utils/http-error")

// droits d'acces un service pour les donnees qui en dependent (creneaux et reservations)

function isOwnerOrOrganizer(offering, user) {
    return user != null && (user.role === "organizer" || user.id === offering.userId)
}

function requireOwnerOrOrganizer(offering, user) {
    if (!isOwnerOrOrganizer(offering, user))
        throw new HttpError(403, "ACCES_REFUSE", "Vous devez être le prestataire concerné pour y accéder")
}

function isAccessibleOffering(offering, user) {
    return (offering.isPublic && offering.isActive) || (isOwnerOrOrganizer(offering, user));
}

function requireType(offering, type) {
    if (offering.type !== type)
        throw new HttpError(400, "TYPE_DE_SERVICE_INVALIDE", `Le service ${offering.id} n'est pas de type ${type}`);
}

// user vaut undefined pour un visiteur non connecté : il n'accède qu'aux services publics et actifs
async function getAccessibleOffering(id, user) {
    const [rows] = await db.execute(
        `SELECT id, provider_id AS userId, type, is_public AS isPublic, is_active AS isActive
         FROM offerings WHERE id = ?`, [id])
    const offering = rows[0]
    if (!offering)
        throw new HttpError(404, "PRESTATION_INTROUVABLE", `Aucun service portant l'id ${id}`)
    if (!(offering.isPublic && offering.isActive) && !isOwnerOrOrganizer(offering, user))
        throw new HttpError(403, "ACCES_REFUSE", "Ce service n'est pas public")
    return offering
}

module.exports = { isOwnerOrOrganizer, requireOwnerOrOrganizer, getAccessibleOffering, isAccessibleOffering, requireType }
