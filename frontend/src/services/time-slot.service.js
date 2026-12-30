import LocalSource from "./Localsource/Localsource.time-slot.service.js";
import {errorResponse} from "../utils/response.js";

async function callService(serviceCall, errorMessage) {
    try {
        return await serviceCall();
    } catch (err) {
        console.error(err);
        return errorResponse(500, errorMessage);
    }
}

async function getTimeSlots(offeringId) {
    return callService(() => LocalSource.getTimeSlots(offeringId),
        "Erreur lors de la lecture des créneaux");
}

async function createTimeSlot(offeringId, { startAt, endAt, capacity, maxSeatsPerReservation }) {
    return callService(() => LocalSource.createTimeSlot(offeringId, { startAt, endAt, capacity, maxSeatsPerReservation }),
        "Erreur lors de l'ajout du créneau");
}

async function deleteTimeSlot(id) {
    return callService(() => LocalSource.deleteTimeSlot(id),
        "Erreur lors de la suppression du créneau");
}

async function getTimeSlotReservations(timeSlotId) {
    return callService(() => LocalSource.getTimeSlotReservations(timeSlotId),
        "Erreur lors de la lecture des inscrits");
}

async function getUserReservations() {
    return callService(() => LocalSource.getUserReservations(),
        "Erreur lors de la lecture de vos réservations");
}

async function createReservation(timeSlotId, { name, email, nbSeats }) {
    return callService(() => LocalSource.createReservation(timeSlotId, { name, email, nbSeats }),
        "Erreur lors de la réservation");
}

async function deleteReservation(id) {
    return callService(() => LocalSource.deleteReservation(id),
        "Erreur lors de l'annulation de la réservation");
}

export default {
    getTimeSlots,
    createTimeSlot,
    deleteTimeSlot,
    getTimeSlotReservations,
    getUserReservations,
    createReservation,
    deleteReservation
}
