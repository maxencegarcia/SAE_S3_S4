import {loadFromLocalStorage, saveToLocalStorage, storageKeys} from "../../utils/storage.js"
import {requirement as dataServices} from "../../data/requirement.js";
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

