
import * as LocalSource from "./Localsource/Localsource.participation-requests.service.js";
import { t } from '../i18n/index.js'


async function proposeParticipationRequestFromLocalSource(request) {
    return LocalSource.proposeParticipationRequest(request)
}

async function proposeParticipationRequest(request) {
    let response = null
    try {
        response = await proposeParticipationRequestFromLocalSource(request)
    } catch (err) {
        response = { error: 1, status: 500, data: t('errors.requestFailed') }
    }
    return response
}

async function rejectParticipationRequestFromLocalSource(activityRequestId, message) {
    return LocalSource.rejectParticipationRequest(activityRequestId, message)
}

async function rejectParticipationRequest(activityRequestId, message) {
    let response = null
    try {
        response = await rejectParticipationRequestFromLocalSource(activityRequestId, message)
    } catch (err) {
        response = { error: 1, status: 500, data: 'Erreur lors du refus de la demande' }
    }
    return response
}

async function acceptParticipationRequestFromLocalSource(activityRequestId, locationId) {
    return LocalSource.acceptParticipationRequest(activityRequestId, locationId)
}

async function acceptParticipationRequest(activityRequestId, locationId) {
    let response = null
    try {
        response = await acceptParticipationRequestFromLocalSource(activityRequestId, locationId)
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de l'acceptation de la demande" }
    }
    return response
}

async function getPendingParticipationRequestsFromLocalSource() {
    return await LocalSource.getPendingParticipationRequests();
}

async function getPendingParticipationRequests() {
    let response = null
    try {
        response = await getPendingParticipationRequestsFromLocalSource();
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de la lecture des demandes de participation" }
    }
    return response
}

async function getParticipationRequestFromLocalSource(id) {
    return LocalSource.getParticipationRequest(id);
}


async function getParticipationRequest(id) {
    let response = null
    try {
        response = await getParticipationRequestFromLocalSource(id);
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de la lecture de la demande de participation" }
    }
    return response
}

export default {
    proposeParticipationRequest,
    rejectParticipationRequest,
    acceptParticipationRequest,
    getPendingParticipationRequests,
    getParticipationRequest
}

