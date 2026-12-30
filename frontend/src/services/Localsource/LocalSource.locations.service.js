import {locations as dataLocations} from "../../data/locations.js";
import {loadFromLocalStorage, storageKeys} from "../../utils/storage.js";
import {errorResponse, isErrorResponse, okResponse} from "../../utils/response.js";
import LocalSourceProviderService from "./LocalSource.provider.service.js";

const locations = loadFromLocalStorage(storageKeys.LOCATIONS, dataLocations);

async function getLocation(id) {
    id = Number(id);
    if (!Number.isInteger(id))
        return errorResponse(400, "id invalide");

    const result = locations
        .find( l => (l.id === id));

    if (!result)
        return errorResponse(404, "Aucun endroit portant cet id");

    return okResponse({...result});
}

async function getLocations() {
    return okResponse([...locations]);
}

async function getFreeLocations() {
    const providersResponse = await LocalSourceProviderService.getProviders();
    if (isErrorResponse(providersResponse))
        return providersResponse;

    const providers = providersResponse.data;
    const takenSet = new Set(providers.map( p => (p.locationId)));

    const result = (locations.filter(l => !takenSet.has(l.id)));
    return okResponse(result);
}

export default {
    getLocation,
    getLocations,
    getFreeLocations
}