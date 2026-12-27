import {load_from_local_storage, save_to_local_storage, storageKeys} from "../../utils/storage.js"
import {services as dataServices} from "../../data/services.js";
import {okResponse} from "../../utils/response.js";


const services = load_from_local_storage(storageKeys.SERVICES, dataServices);

function saveServices(){
    save_to_local_storage(storageKeys.SERVICES, services);
}

export async function getServices() {
    return okResponse(services.map(s => ({ ...s })))
}

export default {
    getServices, saveServices
}