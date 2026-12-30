import LocalSource from "./Localsource/LocalSource.provider.service.js"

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

export default {
    getProviders
}

