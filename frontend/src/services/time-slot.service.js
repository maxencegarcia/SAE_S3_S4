import LocalSource from "./Localsource/Localsource.time-slot.service.js";
import {errorResponse} from "../utils/response.js";
import { t } from '../i18n/index.js'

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
        t('errors.timeSlotsFailed'));
}

async function createTimeSlot(offeringId, { startAt, endAt, capacity, maxSeatsPerReservation }) {
    return callService(() => LocalSource.createTimeSlot(offeringId, { startAt, endAt, capacity, maxSeatsPerReservation }),
        t('errors.createTimeSlotFailed'));
}

async function deleteTimeSlot(id) {
    return callService(() => LocalSource.deleteTimeSlot(id),
        t('errors.deleteTimeSlotFailed'));
}

async function getTimeSlotReservations(timeSlotId) {
    return callService(() => LocalSource.getTimeSlotReservations(timeSlotId),
        t('errors.attendeesFailed'));
}

async function getUserReservations() {
    return callService(() => LocalSource.getUserReservations(),
        t('errors.myReservationsFailed'));
}

async function createReservation(timeSlotId, { name, email, nbSeats }) {
    return callService(() => LocalSource.createReservation(timeSlotId, { name, email, nbSeats }),
        t('errors.reserveFailed'));
}

async function deleteReservation(id) {
    return callService(() => LocalSource.deleteReservation(id),
        t('errors.cancelReservationFailed'));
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
