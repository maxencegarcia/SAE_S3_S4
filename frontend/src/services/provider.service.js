import LocalSource from "./Localsource/LocalSource.provider.service.js"
import OfferingSource from "./Localsource/Localsource.offering.service.js"

async function getProvidersFromLocalSource() {
    return LocalSource.getProviders()
}

async function getProviders() {
    let response = null
    try {
        response = await getProvidersFromLocalSource()
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de l'envoi de la demande" }
    }
    return response
}

async function modifyProviderNeeds(userId, needIds) {
    return OfferingSource.modifyProviderNeeds(userId, needIds)
}

export default {
    getProviders,
    modifyProviderNeeds
}