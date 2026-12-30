import {providers as dataProviders} from "../../data/providers.js";
import {isErrorResponse, okResponse} from "../../utils/response.js";
import LocalsourceUserService from "./Localsource.user.service.js";
import {userStatus, userRoles} from "../../constants/data-constants.js";
import {loadFromLocalStorage, saveToLocalStorage, storageKeys} from "../../utils/storage.js"

const providers = loadFromLocalStorage(storageKeys.PROVIDERS, dataProviders);

function saveProviders() {
    saveToLocalStorage(storageKeys.PROVIDERS, providers);
}

async function getProviders() {
    return okResponse([...providers]);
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
        image: ''
    }

    providers.push(provider);
    saveProviders();
    return okResponse(provider);

}

export default {
    getProviders,
    createPendingProvider
}

