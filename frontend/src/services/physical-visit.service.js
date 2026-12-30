import LocalSource from "./Localsource/Localsource.physical-visit.service.js";

async function getPhysicalVisitsCountFromLocalSource(offeringId) {
    return LocalSource.getPhysicalVisitsCount(offeringId)
}

async function getPhysicalVisitsCount(offeringId) {
    let response = null
    try {
        response = await getPhysicalVisitsCountFromLocalSource(offeringId)
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de la lecture du nombre de visites" }
    }
    return response
}

async function createPhysicalVisitFromLocalSource(offeringId, number) {
    return LocalSource.createPhysicalVisit(offeringId, number)
}

async function createPhysicalVisit(offeringId, number) {
    let response = null
    try {
        response = await createPhysicalVisitFromLocalSource(offeringId, number)
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de l'enregistrement de la visite" }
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
        response = { error: 1, status: 500, data: "Erreur lors de la lecture des visites" }
    }
    return response
}

export default {
    getPhysicalVisitsCount,
    createPhysicalVisit,
    getPhysicalVisits
}

