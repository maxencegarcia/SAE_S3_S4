import {load_from_local_storage, save_to_local_storage, storageKeys} from "../../utils/storage.js"
import {need as dataServices} from "../../data/need.js";
import {okResponse} from "../../utils/response.js";


const needs = load_from_local_storage(storageKeys.NEEDS, dataServices);

function saveNeeds(){
    save_to_local_storage(storageKeys.NEEDS, needs);
}

export async function getNeeds() {
    return okResponse(needs.map(n => ({ ...n })))
}

export default {
    getNeeds, saveServices: saveNeeds
}

