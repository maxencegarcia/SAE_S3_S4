import {providers as dataProviders} from "../../data/providers.js";
import {offerings as dataOfferings} from "../../data/offerings.js";
import {isErrorResponse, okResponse, errorResponse} from "../../utils/response.js";
import LocalsourceUserService from "./Localsource.user.service.js";
import {userStatus, userRoles} from "../../constants/data-constants.js";
import {loadFromLocalStorage, saveToLocalStorage, storageKeys} from "../../utils/storage.js"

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

async function createPendingProvider(login, password, email, name) {
    const addResponse= await LocalsourceUserService.createUser({
        login,
        password,
        email,
        role : userRoles.PROVIDER,
        status : userStatus.PENDING
    });

    if (isErrorResponse(addResponse)) {
        return addResponse;
    }

    const provider ={
        userId: addResponse.data.id,
        name,
        presentation: '',
        image: '',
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