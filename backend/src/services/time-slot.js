const db = require("../config/db")
const HttpError = require("../utils/http-error")
const { withTransaction } = require("../utils/database")
const { invalid, parseInteger, parseDate, requireChanges } = require("../utils/validate")
const { getAccessibleOffering, requireOwnerOrOrganizer } = require("./offering-access")

const SELECT_TIME_SLOTS = `
    SELECT id, offering_id AS offeringId, start_at AS startAt, end_at AS endAt, capacity,
           capacity - (SELECT CAST(COALESCE(SUM(nb_seats), 0) AS SIGNED)
                       FROM time_slot_reservations WHERE time_slot_id = time_slots.id) AS remaining
    FROM time_slots`

async function requireTimeSlotOffering(id, user) {
    const offering = await getAccessibleOffering(id, user)
    if (offering.type !== "timeSlot")
        throw new HttpError(400, "TYPE_DE_SERVICE_INVALIDE", `Le service ${id} ne propose pas de créneaux`)
    return offering
}

async function getTimeSlots(offeringId, user) {
    await requireTimeSlotOffering(offeringId, user)
    const [rows] = await db.execute(`${SELECT_TIME_SLOTS} WHERE offering_id = ? ORDER BY start_at, id`, [offeringId])
    return rows
}

// Vérifie aussi que l'utilisateur a accès au service du créneau
async function getTimeSlotById(id, user) {
    const [rows] = await db.execute(`${SELECT_TIME_SLOTS} WHERE id = ?`, [id])
    if (!rows[0])
        throw new HttpError(404, "CRENEAU_INTROUVABLE", `Aucun créneau portant l'id ${id}`)
    const offering = await getAccessibleOffering(rows[0].offeringId, user)
    return { timeSlot: rows[0], offering }
}

function checkPeriod(startAt, endAt) {
    if (endAt <= startAt)
        throw invalid("La fin du créneau doit être après son début")
}

async function createTimeSlot(offeringId, body, user) {
    requireOwnerOrOrganizer(await requireTimeSlotOffering(offeringId, user), user)
    const startAt = parseDate(body.startAt, "startAt")
    const endAt = parseDate(body.endAt, "endAt")
    const capacity = parseInteger(body.capacity, "capacity", 1)
    checkPeriod(startAt, endAt)

    const [result] = await db.execute("INSERT INTO time_slots (offering_id, start_at, end_at, capacity) VALUES (?, ?, ?, ?)",
        [offeringId, startAt, endAt, capacity])
    return (await getTimeSlotById(result.insertId, user)).timeSlot
}

async function updateTimeSlot(id, body, user) {
    const { timeSlot, offering } = await getTimeSlotById(id, user)
    requireOwnerOrOrganizer(offering, user)

    const changes = {}
    if (body.startAt !== undefined) changes.start_at = parseDate(body.startAt, "startAt")
    if (body.endAt !== undefined) changes.end_at = parseDate(body.endAt, "endAt")
    if (body.capacity !== undefined) changes.capacity = parseInteger(body.capacity, "capacity", 1)
    requireChanges(changes)
    checkPeriod(changes.start_at ?? timeSlot.startAt, changes.end_at ?? timeSlot.endAt)

    await withTransaction(async connection => {
        // Verrouille le créneau : personne ne réserve pendant la vérification
        await connection.execute("SELECT id FROM time_slots WHERE id = ? FOR UPDATE", [id])
        const [[{ reserved }]] = await connection.execute(
            "SELECT CAST(COALESCE(SUM(nb_seats), 0) AS SIGNED) AS reserved FROM time_slot_reservations WHERE time_slot_id = ?", [id])
        if (changes.capacity < reserved)
            throw new HttpError(409, "CAPACITE_INSUFFISANTE", `Ce créneau compte déjà ${reserved} place(s) réservée(s)`)
        await connection.query("UPDATE time_slots SET ? WHERE id = ?", [changes, id])
    })
    return (await getTimeSlotById(id, user)).timeSlot
}

// Les réservations du créneau sont supprimées avec lui, par cascade
async function deleteTimeSlot(id, user) {
    const { offering } = await getTimeSlotById(id, user)
    requireOwnerOrOrganizer(offering, user)
    await db.execute("DELETE FROM time_slots WHERE id = ?", [id])
}

module.exports = { getTimeSlots, getTimeSlotById, createTimeSlot, updateTimeSlot, deleteTimeSlot }
