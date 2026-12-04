
import * as LocalSource from "./Localsource/Localsource.participation-requests.service.js";


async function proposeParticipationRequestFromLocalSource(request) {
    return LocalSource.proposeParticipationRequest(request)
}

async function proposeParticipationRequest(request) {
    let response = null
    try {
        response = await proposeParticipationRequestFromLocalSource(request)
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de l'envoi de la demande" }
    }
    return response
}

async function rejectParticipationRequestFromLocalSource(activityRequestId) {
    return LocalSource.rejectParticipationRequest(activityRequestId)
}

async function rejectParticipationRequest(activityRequestId) {
    let response = null
    try {
        response = await rejectParticipationRequestFromLocalSource(activityRequestId)
    } catch (err) {
        response = { error: 1, status: 500, data: 'Erreur lors du refus de la demande' }
    }
    return response
}

async function acceptParticipationRequestFromLocalSource(activityRequestId) {
    return LocalSource.acceptParticipationRequest(activityRequestId)
}

async function acceptParticipationRequest(activityRequestId) {
    let response = null
    try {
        response = await acceptParticipationRequestFromLocalSource(activityRequestId)
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de l'acceptation de la demande" }
    }
    return response
}

async function getParticipationRequestsFromLocalSource() {
    let response = null
    try {
        response = await LocalSource.getParticipationRequests();
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de demande d'activité" }
    }
    return response
}

async function getParticipationRequests() {
    let response = null
    try {
        response = await getParticipationRequestsFromLocalSource();
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de la demande d'activité" }
    }
    return response
}

async function getParticipationRequestFromLocalSource(id) {
    let response = null
    try {
        response = await LocalSource.getParticipationRequest(id);
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de demande d'activité" }
    }
    return response
}


async function getParticipationRequest(id) {
    return await getParticipationRequestFromLocalSource(id);
}

export default {
    proposeParticipationRequest,
    rejectParticipationRequest,
    acceptParticipationRequest,
    getParticipationRequests,
    getParticipationRequest
}