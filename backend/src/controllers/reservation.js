const reservationService = require("../services/reservation")
const parseId = require("../utils/parse-id")
const { sendOk } = require("../utils/response")

async function getUserReservations(req, res) {
    const reservations = await reservationService.getUserReservations(req.user)
    sendOk(res, { reservations })
}

async function getTimeSlotReservations(req, res) {
    const reservations = await reservationService.getTimeSlotReservations(parseId(req.params.id), req.user)
    sendOk(res, { reservations })
}

async function createReservation(req, res) {
    const reservation = await reservationService.createReservation(parseId(req.params.id), req.body, req.user)
    sendOk(res, { reservation }, 201)
}

async function deleteReservation(req, res) {
    const id = parseId(req.params.id)
    await reservationService.deleteReservation(id, req.user)
    sendOk(res, { id })
}

module.exports = { getUserReservations, getTimeSlotReservations, createReservation, deleteReservation }
