import {
    participationRequests as dataParticipationRequests,
    participationRejections as dataParticipationRejections,
    participationRequestStatus,
} from "../../data/participation-requests.js";
import LocalsourceUserService from "./Localsource.user.service.js";

import { errorResponse, okResponse } from "../../utils/response.js";

const participationRequests = [...dataParticipationRequests];
const participationRejections = [...dataParticipationRequests];

let nextActivityRequestId = participationRequests.length;

async function checkOrganizer() {
    const user = await LocalsourceUserService.getUserWithRole('orga');
    return user ? null : errorResponse(403, 'Accès refusé');
}

function findRequestIndex(id) {
    return participationRequests.findIndex(r => r.id === Number(id));
}

export async function proposeParticipationRequest({ providerName, email, offeringName, description }) {
    const id = nextActivityRequestId++;
    participationRequests.push({
        id,
        offeringName,
        providerName,
        email,
        description
    });
    return okResponse({ id });
}

export async function rejectParticipationRequest(activityRequestId, message) {
    const forbidden = await checkOrganizer();
    if (forbidden)
        return forbidden;

    const index = findRequestIndex(activityRequestId);
    if (index === -1)
        return errorResponse(404, 'Aucune demande de prestation avec cet id');

    let request = participationRequests[index];
    request.status=participationRequestStatus.REJECTED;

    let rejection = {id : activityRequestId, message, rejectedAt : Date.now()};
    participationRejections.push(rejection);


    return okResponse({ id: request.id });
}

export async function acceptParticipationRequest(activityRequestId) {
    const forbidden = await checkOrganizer();
    if (forbidden)
        return forbidden;

    const index = findRequestIndex(activityRequestId);
    if (index === -1)
        return errorResponse(404, 'Aucune demande de prestation avec cet id');

    const request = participationRequests[index];
    participationRequests.splice(index, 1);

    LocalsourceUserService.createPendingProvider(request.providerName, request.email );
    return okResponse({ id: request.id });
}

export async function getParticipationRequests() {
    return okResponse([...participationRequests]);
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
    getParticipationRequests,
    getRejectedParticipationsRequests,
    getParticipationRequest
};