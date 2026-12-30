import {providers as dataProviders} from "../../data/providers.js";
import {errorResponse, isErrorResponse, okResponse} from "../../utils/response.js";
import LocalsourceUserService from "./Localsource.user.service.js";
import {userStatus, userRoles} from "../../constants/data-constants.js";
import {loadFromLocalStorage, saveToLocalStorage, storageKeys} from "../../utils/storage.js"
import LocalSourceLocationsService from "./LocalSource.locations.service.js";

const providers = loadFromLocalStorage(storageKeys.PROVIDERS, dataProviders);

function saveProviders() {
    saveToLocalStorage(storageKeys.PROVIDERS, providers);
}

async function getProviders() {
    return okResponse([...providers]);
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
        locationId
    }

    providers.push(provider);
    saveProviders();
    return okResponse(provider);
}

export default {
    getProviders,
    createPendingProvider
}

