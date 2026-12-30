import {participationRequests as dataParticipationRequests,} from "../../data/participation-requests.js";
import LocalSourceUserService from "./Localsource.user.service.js";
import LocalSourceProviderService from "./LocalSource.provider.service.js";
import {errorResponse, isErrorResponse, okResponse} from "../../utils/response.js";
import {participationRequestStatus, userRoles} from "../../constants/data-constants.js";
import {loadFromLocalStorage, saveToLocalStorage, storageKeys} from "../../utils/storage.js"

const participationRequests = loadFromLocalStorage(
    storageKeys.PARTICIPATION_REQUESTS,
    dataParticipationRequests
);


let nextActivityRequestId = Math.max(0, ...participationRequests.map(r => r.id)) + 1;

function saveParticipationRequests() {
    saveToLocalStorage(storageKeys.PARTICIPATION_REQUESTS, participationRequests);
}

async function checkOrganizer() {
    const response = await  LocalSourceUserService.requireRole(userRoles.ORGANIZER);
    return !isErrorResponse(response);
}

function findRequestIndex(id) {
    return participationRequests.findIndex(r => r.id === Number(id));
}

export async function proposeParticipationRequest({ login,  email, providerName, description }) {
    const id = nextActivityRequestId++;
    participationRequests.push({
        id,
        login,
        providerName,
        email,
        description,
        status: participationRequestStatus.PENDING,
        message : null,
        decidedAt : null
    });
    saveParticipationRequests();
    return okResponse({ id });
}

export async function rejectParticipationRequest(activityRequestId, message) {
    const authorized = await checkOrganizer();
    if (!authorized)
        return errorResponse(403, "Il faut être organisateur pour refuser une demande");

    const index = findRequestIndex(activityRequestId);
    if (index === -1)
        return errorResponse(404, 'Aucune demande de prestation avec cet id');

    let request = participationRequests[index];
    if (request.status!==participationRequestStatus.PENDING) {
        return errorResponse(409, "Cette demande de participation n'est pas en attente");
    }

    request.status=participationRequestStatus.REJECTED;
    request.decidedAt = new Date().toISOString();
    request.message = message;

    saveParticipationRequests();

    return okResponse({...request});
}

export async function acceptParticipationRequest(id, locationId) {
    const authorized = await checkOrganizer();
    if (!authorized)
        return errorResponse(403, "Il faut être organisateur pour accepter une demande");

    const index = findRequestIndex(id);
    if (index === -1)
        return errorResponse(404, 'Aucune demande de prestation avec cet id');

    const request = participationRequests[index];
    if (request.status !== participationRequestStatus.PENDING)
        return errorResponse(409, "La demande de participation n'est pas en attente");

    const creationResponse = await LocalSourceProviderService.createPendingProvider(request.login, request.email, request.providerName, locationId);

    if (isErrorResponse(creationResponse))
        return creationResponse;

    request.status = participationRequestStatus.ACCEPTED;
    request.decidedAt = new Date().toISOString();
    saveParticipationRequests();

    return okResponse({ id: request.id });
}

export async function getPendingParticipationRequests() {
    const authorized = await checkOrganizer();
    if (!authorized)
        return errorResponse(403, "Il faut être organisateur pour voir les demandes en attente");
    return okResponse(participationRequests.filter( req => {return req.status===participationRequestStatus.PENDING} ));
}

export async function getRejectedParticipationsRequests() {
    // TODO

    return okResponse([]);
}

export async function getParticipationRequest(id) {
    const authorized = await checkOrganizer();
    if (!authorized)
        return errorResponse(403, "Il faut être organisateur pour voir une demande en attente");
    const request = participationRequests.find(r => r.id === Number(id));

    if (!request)
        return errorResponse(404, 'Aucune demande de prestation avec cet id');

    return okResponse({ ...request });
}

export default {
    proposeParticipationRequest,
    rejectParticipationRequest,
    acceptParticipationRequest,
    getPendingParticipationRequests,
    getRejectedParticipationsRequests,
    getParticipationRequest
};

