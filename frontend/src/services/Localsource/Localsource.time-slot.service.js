import { timeSlots as dataTimeSlots, timeSlotReservations as dataReservations } from "../../data/time-slots.js";
import { loadFromLocalStorage, saveToLocalStorage, storageKeys } from "../../utils/storage.js";
import { offeringType} from "../../constants/data-constants.js";
import { errorResponse, isErrorResponse, okResponse } from "../../utils/response.js";
import LocalSourceOfferingsService from "./Localsource.offering.service.js";
import LocalsourceUserService from "./Localsource.user.service.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const timeSlots = loadFromLocalStorage(storageKeys.TIME_SLOTS, dataTimeSlots);
const reservations = loadFromLocalStorage(storageKeys.TIME_SLOT_RESERVATIONS, dataReservations);

function saveTimeSlots() {
    saveToLocalStorage(storageKeys.TIME_SLOTS, timeSlots);
}

function saveReservations() {
    saveToLocalStorage(storageKeys.TIME_SLOT_RESERVATIONS, reservations);
}

function nextId(items) {
    return items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}

function reservationsOf(timeSlotId) {
    return reservations.filter(r => r.timeSlotId === timeSlotId
        && (r.userId === null || LocalsourceUserService.getUserById(r.userId)));
}

function withRemaining(timeSlot) {
    const reserved = reservationsOf(timeSlot.id).reduce((sum, r) => sum + r.nbSeats, 0);
    return { ...timeSlot, remaining: timeSlot.capacity - reserved };
}

async function getTimeSlotOffering(offeringId) {
    const response = await LocalSourceOfferingsService.getOfferingById(offeringId);
    if (isErrorResponse(response))
        return response;
    if (response.data.type !== offeringType.TIMESLOT)
        return errorResponse(400, "Ce service ne propose pas de créneaux");
    return response;
}

async function requireManagedOffering(offeringId) {
    const response = await getTimeSlotOffering(offeringId);
    if (isErrorResponse(response))
        return response;
    const authorization = await LocalsourceUserService.requireSelfOrOrganizer(response.data.userId);
    return isErrorResponse(authorization) ? authorization : response;
}

function findTimeSlot(id) {
    const timeSlot = timeSlots.find(s => s.id === Number(id));
    return timeSlot ? okResponse(timeSlot) : errorResponse(404, "Aucun créneau portant cet id");
}

async function getTimeSlots(offeringId) {
    const offeringResponse = await getTimeSlotOffering(offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    return okResponse(timeSlots
        .filter(s => s.offeringId === offeringResponse.data.id)
        .map(withRemaining)
        .sort((a, b) => a.startAt.localeCompare(b.startAt)));
}

async function createTimeSlot(offeringId, { startAt, endAt, capacity, maxSeatsPerReservation }) {
    const offeringResponse = await requireManagedOffering(offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    const start = new Date(startAt);
    const end = new Date(endAt);
    if (!startAt || !endAt || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()))
        return errorResponse(400, "Les dates de début et de fin sont obligatoires");
    if (end <= start)
        return errorResponse(400, "La fin du créneau doit être après son début");

    capacity = Number(capacity);
    if (!Number.isInteger(capacity) || capacity <= 0)
        return errorResponse(400, "Le nombre de places doit être un entier supérieur à 0");

    if (maxSeatsPerReservation === "" || maxSeatsPerReservation === undefined)
        maxSeatsPerReservation = null;
    if (maxSeatsPerReservation !== null) {
        maxSeatsPerReservation = Number(maxSeatsPerReservation);
        if (!Number.isInteger(maxSeatsPerReservation) || maxSeatsPerReservation <= 0)
            return errorResponse(400, "La limite de places par reservation doit etre un entier superieur a 0");
    }

    const timeSlot = {
        id: nextId(timeSlots),
        offeringId: offeringResponse.data.id,
        startAt: start.toISOString(),
        endAt: end.toISOString(),
        capacity,
        maxSeatsPerReservation
    };
    timeSlots.push(timeSlot);
    saveTimeSlots();
    return okResponse(withRemaining(timeSlot));
}

async function deleteTimeSlot(id) {
    const timeSlotResponse = findTimeSlot(id);
    if (isErrorResponse(timeSlotResponse))
        return timeSlotResponse;

    const timeSlot = timeSlotResponse.data;
    const offeringResponse = await requireManagedOffering(timeSlot.offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    timeSlots.splice(timeSlots.indexOf(timeSlot), 1);
    for (let i = reservations.length - 1; i >= 0; i--) {
        if (reservations[i].timeSlotId === timeSlot.id)
            reservations.splice(i, 1);
    }
    saveTimeSlots();
    saveReservations();
    return okResponse({ id: timeSlot.id });
}

async function getTimeSlotReservations(timeSlotId) {
    const timeSlotResponse = findTimeSlot(timeSlotId);
    if (isErrorResponse(timeSlotResponse))
        return timeSlotResponse;

    const offeringResponse = await requireManagedOffering(timeSlotResponse.data.offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    return okResponse(reservationsOf(timeSlotResponse.data.id).map(r => ({ ...r })));
}

async function getUserReservations() {
    const userResponse = await LocalsourceUserService.getCurrentUser();
    if (isErrorResponse(userResponse))
        return userResponse;

    return okResponse(reservations.filter(r => r.userId === userResponse.data.id).map(r => ({ ...r })));
}

async function createReservation(timeSlotId, { name, email, nbSeats }) {
    const timeSlotResponse = findTimeSlot(timeSlotId);
    if (isErrorResponse(timeSlotResponse))
        return timeSlotResponse;

    const timeSlot = timeSlotResponse.data;
    const offeringResponse = await getTimeSlotOffering(timeSlot.offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    const userResponse = await LocalsourceUserService.getCurrentUser();
    const account = isErrorResponse(userResponse) ? null : LocalsourceUserService.getUserById(userResponse.data.id);

    name = (name || account?.login || '').trim();
    if (!name || name.length > 100)
        return errorResponse(400, "Le nom est obligatoire et ne doit pas dépasser 100 caractères");
    email = (email || account?.email || '').trim();
    if (!EMAIL_REGEX.test(email))
        return errorResponse(400, "Adresse email invalide");
    nbSeats = Number(nbSeats);
    if (!Number.isInteger(nbSeats) || nbSeats <= 0)
        return errorResponse(400, "Le nombre de places doit être un entier supérieur à 0");

    const maxSeats = timeSlot.maxSeatsPerReservation;
    if (maxSeats !== null && nbSeats > maxSeats)
        return errorResponse(400, `Ce creneau limite les reservations a ${maxSeats} places`);

    if (account && reservations.some(r => r.timeSlotId === timeSlot.id && r.userId === account.id))
        return errorResponse(409, "Vous avez déjà réservé ce créneau");
    const remaining = withRemaining(timeSlot).remaining;
    if (remaining <= 0)
        return errorResponse(409, "Ce créneau est complet");
    if (nbSeats > remaining)
        return errorResponse(409, `Il ne reste que ${remaining} place(s) sur ce créneau`);

    const reservation = {
        id: nextId(reservations),
        timeSlotId: timeSlot.id,
        userId: account?.id ?? null,
        name,
        email,
        nbSeats,
        createdAt: new Date().toISOString()
    };
    reservations.push(reservation);
    saveReservations();
    return okResponse({ ...reservation });
}


async function deleteReservation(id) {
    const userResponse = await LocalsourceUserService.getCurrentUser();
    if (isErrorResponse(userResponse))
        return userResponse;

    const index = reservations.findIndex(r => r.id === Number(id));
    if (index === -1)
        return errorResponse(404, "Aucune réservation portant cet id");

    const reservation = reservations[index];
    if (reservation.userId !== userResponse.data.id) {
        const timeSlotResponse = findTimeSlot(reservation.timeSlotId);
        if (isErrorResponse(timeSlotResponse))
            return timeSlotResponse;
        const offeringResponse = await requireManagedOffering(timeSlotResponse.data.offeringId);
        if (isErrorResponse(offeringResponse))
            return offeringResponse;
    }

    reservations.splice(index, 1);
    saveReservations();
    return okResponse({ id: reservation.id });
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
