import {providers as dataProviders} from "../../data/providers.js";
import {offerings as dataOfferings} from "../../data/offerings.js";
import {isErrorResponse, okResponse, errorResponse} from "../../utils/response.js";
import LocalsourceUserService from "./Localsource.user.service.js";
import {userStatus, userRoles} from "../../constants/data-constants.js";
import {loadFromLocalStorage, saveToLocalStorage, storageKeys} from "../../utils/storage.js"
import LocalSourceLocationsService from "./LocalSource.locations.service.js";

const providers = loadFromLocalStorage(storageKeys.PROVIDERS, dataProviders);

function saveProviders() {
    saveToLocalStorage(storageKeys.PROVIDERS, providers);
}

const storedOfferings = loadFromLocalStorage(storageKeys.OFFERINGS, dataOfferings);
providers.forEach(p => {
    p.needIds ??= [...new Set(storedOfferings
        .filter(o => o.userId === p.userId)
        .flatMap(o => o.needIds ?? o.serviceIds ?? []))];
});
saveProviders();

export function addProviderNeeds(userId, needIds) {
    const provider = providers.find(p => p.userId === userId);
    if (!provider) return;
    provider.needIds = [...new Set([...provider.needIds, ...needIds])];
    saveProviders();
}

export function setProviderNeeds(userId, needIds) {
    const provider = providers.find(p => p.userId === userId);
    if (!provider)
        return errorResponse(404, "Prestataire introuvable");
    provider.needIds = [...needIds];
    saveProviders();
    return okResponse({...provider});
}

async function getProviders() {
    return okResponse(providers.map(p => ({...p, needIds: [...p.needIds]})));
}


function locationTaken(locationId) {
    return providers.some(l => (l.locationId === locationId));
}

async function createPendingProvider(login, password, email, name, locationId) {
    locationId = Number(locationId);
    if (!Number.isInteger(locationId))
        return errorResponse(400, "Id d'endroit invalide");

    if (locationTaken(locationId))
        return errorResponse(409, "Un prestataire est déjà associé à cet endroit");

    const locationResponse = await LocalSourceLocationsService.getLocation(locationId);
    if (isErrorResponse(locationResponse))
        return locationResponse;

    const addResponse= await LocalsourceUserService.createUser({
        login,
        password,
        email,
        role : userRoles.PROVIDER,
        status : userStatus.PENDING,
    });

    if (isErrorResponse(addResponse)) {
        return addResponse;
    }

    const provider ={
        userId: addResponse.data.id,
        name,
        presentation: '',
        image: '',
        locationId,
        needIds: []
    }

    providers.push(provider);
    saveProviders();
    return okResponse(provider);
}

export default {
    getProviders,
    createPendingProvider
}