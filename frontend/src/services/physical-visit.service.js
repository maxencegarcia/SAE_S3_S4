import LocalSource from "./Localsource/Localsource.physical-visit.service.js";
import { t } from '../i18n/index.js'

async function getPhysicalVisitByIdFromLocalSource(offeringId, physicalVisitId) {
    return LocalSource.getPhysicalVisitById(offeringId, physicalVisitId)
}

async function getPhysicalVisitById(offeringId, physicalVisitId) {
    let response = null
    try {
        response = await getPhysicalVisitByIdFromLocalSource(offeringId, physicalVisitId)
    } catch (err) {
        response = { error: 1, status: 500, data: t('errors.visitsFailed') }
    }
    return response
}

async function getPhysicalVisitsFromLocalSource(offeringId) {
    return LocalSource.getPhysicalVisits(offeringId)
}

async function getPhysicalVisits(offeringId) {
    let response = null
    try {
        response = await getPhysicalVisitsFromLocalSource(offeringId)
    } catch (err) {
        response = { error: 1, status: 500, data: t('errors.visitsFailed') }
    }
    return response
}

async function createPhysicalVisitFromLocalSource(offeringId, { number, visitedAt }) {
    return LocalSource.createPhysicalVisit(offeringId, { number, visitedAt })
}

async function createPhysicalVisit(offeringId, { number, visitedAt }) {
    let response = null
    try {
        response = await createPhysicalVisitFromLocalSource(offeringId, { number, visitedAt })
    } catch (err) {
        response = { error: 1, status: 500, data: t('errors.createVisitFailed') }
    }
    return response
}

async function editPhysicalVisitFromLocalSource(offeringId, physicalVisitId, { number, visitedAt }) {
    return LocalSource.editPhysicalVisit(offeringId, physicalVisitId, { number, visitedAt })
}

async function editPhysicalVisit(offeringId, physicalVisitId, { number, visitedAt }) {
    let response = null
    try {
        response = await editPhysicalVisitFromLocalSource(offeringId, physicalVisitId, { number, visitedAt })
    } catch (err) {
        response = { error: 1, status: 500, data: t('errors.updateVisitFailed') }
    }
    return response
}

async function deletePhysicalVisitFromLocalSource(offeringId, physicalVisitId) {
    return LocalSource.deletePhysicalVisit(offeringId, physicalVisitId)
}

async function deletePhysicalVisit(offeringId, physicalVisitId) {
    let response = null
    try {
        response = await deletePhysicalVisitFromLocalSource(offeringId, physicalVisitId)
    } catch (err) {
        response = { error: 1, status: 500, data: t('errors.deleteVisitFailed') }
    }
    return response
}

export default {
    getPhysicalVisitById,
    getPhysicalVisits,
    createPhysicalVisit,
    editPhysicalVisit,
    deletePhysicalVisit
}

