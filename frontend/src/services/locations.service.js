import LocalSource from "./Localsource/LocalSource.locations.service.js";


async function getLocationFromLocalSource(id) {
    return LocalSource.getLocation(id)
}

async function getLocation(id) {
    let response = null
    try {
        response = await getLocationFromLocalSource(id)
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de la lecture de l'emplacement" }
    }
    return response
}

async function getLocationsFromLocalSource() {
    return LocalSource.getLocations()
}

async function getLocations() {
    let response = null
    try {
        response = await getLocationsFromLocalSource()
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de la lecture des emplacements" }
    }
    return response
}

async function getFreeLocationsFromLocalSource() {
    return LocalSource.getFreeLocations()
}

async function getFreeLocations() {
    let response = null
    try {
        response = await getFreeLocationsFromLocalSource()
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de la lecture des emplacements libres" }
    }
    return response
}

export default {
    getLocation,
    getLocations,
    getFreeLocations
}