import {event as dataEvent} from "../../data/event.js"
import {loadFromLocalStorage, saveToLocalStorage, storageKeys} from "../../utils/storage.js";
import {errorResponse, isErrorResponse, okResponse} from "../../utils/response.js";
import localsourceUserService from "./Localsource.user.service.js";
import {userRoles} from "../../constants/data-constants.js";

const event = loadFromLocalStorage(storageKeys.EVENT, dataEvent);

async function getEvent() {
    return okResponse({...event[0]});
}

async function editEvent(title, presentation) {
    const authorizedResponse = await localsourceUserService.requireRole(userRoles.ORGANIZER);
    if (isErrorResponse(authorizedResponse))
        return authorizedResponse;

    if (!title || !presentation || !title.trim() || !presentation.trim())
        return errorResponse(400, "Le titre et la présentation sont obligatoires");
    
    const e = event[0];
    e.title = title.trim();
    e.presentation = presentation.trim();
    saveToLocalStorage(storageKeys.EVENT, event);
    return okResponse({...e});
}

export default {
    getEvent,
    editEvent
}