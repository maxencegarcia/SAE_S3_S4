import LocalSource from "./Localsource/Localsource.physical-visit.service.js";

async function getPhysicalVisitsCountFromLocalSource(providerId) {
    return LocalSource.getPhysicalVisitsCount(providerId)
}

async function getPhysicalVisitsCount(providerId) {
    let response = null
    try {
        response = await getPhysicalVisitsCountFromLocalSource(providerId)
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de la lecture du nombre de visites" }
    }
    return response
}

async function createPhysicalVisitFromLocalSource(number) {
    return LocalSource.createPhysicalVisit(number)
}

async function createPhysicalVisit(number) {
    let response = null
    try {
        response = await createPhysicalVisitFromLocalSource(number)
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de l'enregistrement de la visite" }
    }
    return response
}

async function getPhysicalVisitsFromLocalSource(providerId) {
    return LocalSource.getPhysicalVisits(providerId)
}

async function getPhysicalVisits(providerId) {
    let response = null
    try {
        response = await getPhysicalVisitsFromLocalSource(providerId)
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