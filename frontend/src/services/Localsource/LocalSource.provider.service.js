import {providers as dataProviders} from "../../data/providers.js";
import {isErrorResponse, okResponse} from "../../utils/response.js";
import LocalsourceUserService from "./Localsource.user.service.js";
import {userStatus, userRoles} from "../../constants/data-constants.js";
import {load_from_local_storage, save_to_local_storage, storageKeys} from "../../utils/storage.js"

const providers = load_from_local_storage(storageKeys.PROVIDERS, dataProviders);

function saveProviders() {
    save_to_local_storage(storageKeys.PROVIDERS, providers);
}

async function getProviders() {
    return okResponse([...providers]);
}

async function createPendingProvider(login, email, name) {
    const addResponse= await LocalsourceUserService.createUser({
        login,
        password : null,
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

