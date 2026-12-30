import {loadFromLocalStorage, saveToLocalStorage, storageKeys} from "../../utils/storage.js"
import {need as dataServices} from "../../data/need.js";
import {okResponse} from "../../utils/response.js";


const needs = loadFromLocalStorage(storageKeys.NEEDS, dataServices);

function saveNeeds(){
    saveToLocalStorage(storageKeys.NEEDS, needs);
}

export async function getNeeds() {
    return okResponse(needs.map(n => ({ ...n })))
}

export default {
    getNeeds, saveServices: saveNeeds
}

