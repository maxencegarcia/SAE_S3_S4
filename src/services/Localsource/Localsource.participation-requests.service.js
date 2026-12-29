import {
    participationRequests as dataParticipationRequests,
    participationRejections as dataParticipationRejections,
} from "../../data/participation-requests.js";
import LocalsourceUserService from "./Localsource.user.service.js";
import LocalSourceProviderService from "./LocalSource.provider.service.js";
import {errorResponse, isErrorResponse, okResponse} from "../../utils/response.js";
import {participationRequestStatus, userRoles} from "../../constants/data-constants.js";
import {load_from_local_storage, save_to_local_storage, storageKeys} from "../../utils/storage.js"

const participationRequests = load_from_local_storage(
    storageKeys.PARTICIPATION_REQUESTS,
    dataParticipationRequests
);

const participationRejections = load_from_local_storage(
    storageKeys.PARTICIPATION_REJECTIONS,
    dataParticipationRejections
);

let nextActivityRequestId = participationRequests.length+1;

function saveParticipationRequests() {
    save_to_local_storage(storageKeys.PARTICIPATION_REQUESTS, participationRequests);
}

function saveParticipationRejections() {
    save_to_local_storage(storageKeys.PARTICIPATION_REJECTIONS, participationRejections);
}

async function checkOrganizer() {
    const response = await  LocalsourceUserService.requireRole(userRoles.ORGANIZER);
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
        status: participationRequestStatus.PENDING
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

    let rejection = {activityRequestId, message, rejectedAt : Date.now()};
    participationRejections.push(rejection);
    saveParticipationRequests();
    saveParticipationRejections();

    return okResponse(rejection);
}

export async function acceptParticipationRequest(id) {
    const authorized = await checkOrganizer();
    if (!authorized)
        return errorResponse(403, "Il faut être organisateur pour accepter une demande");

    const index = findRequestIndex(id);
    if (index === -1)
        return errorResponse(404, 'Aucune demande de prestation avec cet id');

    const request = participationRequests[index];
    const creationResponse = await LocalSourceProviderService.createPendingProvider(request.login, request.email, request.providerName);

    if (isErrorResponse(creationResponse))
        return creationResponse;

    participationRequests.splice(index, 1);
    saveParticipationRequests();

    return okResponse({ id: request.id });
}

export async function getPendingParticipationRequests() {
    return okResponse(participationRequests.filter( req => {return req.status===participationRequestStatus.PENDING} ));
}

export async function getRejectedParticipationsRequests() {
    // TODO

    return okResponse([]);
}

export async function getParticipationRequest(id) {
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

