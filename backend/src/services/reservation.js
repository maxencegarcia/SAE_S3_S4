const db = require("../config/db")
const HttpError = require("../utils/http-error")
const { withTransaction } = require("../utils/database")
const { parseString, parseEmail, parseInteger } = require("../utils/validate")
const { getUserById } = require("./user")
const { isOwnerOrOrganizer, requireOwnerOrOrganizer } = require("./offering-access")
const { getTimeSlotById } = require("./time-slot")

const SELECT_RESERVATIONS = `
    SELECT r.id, r.time_slot_id AS timeSlotId, r.user_id AS userId, r.name, r.email, r.nb_seats AS nbSeats,
           r.created_at AS createdAt, s.start_at AS startAt, s.end_at AS endAt, o.id AS offeringId, o.name AS offeringName
    FROM time_slot_reservations r
    JOIN time_slots s ON s.id = r.time_slot_id
    JOIN offerings o ON o.id = s.offering_id`

async function getUserReservations(user) {
    const [rows] = await db.execute(`${SELECT_RESERVATIONS} WHERE r.user_id = ? ORDER BY s.start_at, r.id`, [user.id])
    return rows
}

// Liste des inscrits d'un créneau, pour le prestataire concerné et les organisateurs
async function getTimeSlotReservations(timeSlotId, user) {
    const { offering } = await getTimeSlotById(timeSlotId, user)
    requireOwnerOrOrganizer(offering, user)
    const [rows] = await db.execute(
        `SELECT id, time_slot_id AS timeSlotId, user_id AS userId, name, email, nb_seats AS nbSeats, created_at AS createdAt
         FROM time_slot_reservations WHERE time_slot_id = ? ORDER BY created_at, id`, [timeSlotId])
    return rows
}

// Sans compte, name et email sont obligatoires. Connecté, ils valent par défaut le login et l'email du compte.
// user vaut undefined pour un visiteur non connecté.
async function createReservation(timeSlotId, body, user) {
    await getTimeSlotById(timeSlotId, user)

    const account = user ? await getUserById(user.id, user) : null
    const name = parseString(body.name ?? account?.login, "name", 100)
    const email = parseEmail(body.email ?? account?.email)
    const nbSeats = parseInteger(body.nbSeats ?? 1, "nbSeats", 1)

    const id = await withTransaction(async connection => {
        // Verrouille le créneau : deux réservations simultanées ne peuvent pas prendre les mêmes places
        const [slots] = await connection.execute("SELECT capacity FROM time_slots WHERE id = ? FOR UPDATE", [timeSlotId])
        if (!slots[0])
            throw new HttpError(404, "CRENEAU_INTROUVABLE", `Aucun créneau portant l'id ${timeSlotId}`)

        const [reservations] = await connection.execute(
            "SELECT user_id AS userId, nb_seats AS nbSeats FROM time_slot_reservations WHERE time_slot_id = ?", [timeSlotId])
        if (user && reservations.some(r => r.userId === user.id))
            throw new HttpError(409, "DEJA_RESERVE", "Vous avez déjà réservé ce créneau")

        const remaining = slots[0].capacity - reservations.reduce((sum, r) => sum + r.nbSeats, 0)
        if (remaining <= 0)
            throw new HttpError(409, "CRENEAU_COMPLET", "Ce créneau est complet")
        if (nbSeats > remaining)
            throw new HttpError(409, "PLACES_INSUFFISANTES", `Il ne reste que ${remaining} place(s) sur ce créneau`)

        const [result] = await connection.execute(
            "INSERT INTO time_slot_reservations (time_slot_id, user_id, name, email, nb_seats) VALUES (?, ?, ?, ?, ?)",
            [timeSlotId, user?.id ?? null, name, email, nbSeats])
        return result.insertId
    })
    const [rows] = await db.execute(`${SELECT_RESERVATIONS} WHERE r.id = ?`, [id])
    return rows[0]
}

// Annulation par l'inscrit, le prestataire concerné ou un organisateur.
// Une réservation faite sans compte ne peut être annulée que par ces deux derniers.
async function deleteReservation(id, user) {
    const [rows] = await db.execute(
        `SELECT r.user_id AS reservedBy, o.provider_id AS userId
         FROM time_slot_reservations r
         JOIN time_slots s ON s.id = r.time_slot_id
         JOIN offerings o ON o.id = s.offering_id
         WHERE r.id = ?`, [id])
    if (!rows[0])
        throw new HttpError(404, "RESERVATION_INTROUVABLE", `Aucune réservation portant l'id ${id}`)
    if (rows[0].reservedBy !== user.id && !isOwnerOrOrganizer(rows[0], user))
        throw new HttpError(403, "ACCES_REFUSE", "Cette réservation n'est pas la vôtre")

    await db.execute("DELETE FROM time_slot_reservations WHERE id = ?", [id])
}

module.exports = { getUserReservations, getTimeSlotReservations, createReservation, deleteReservation }
