import LocalSource from "./Localsource/Localsource.event.service.js";
import { t } from '../i18n/index.js'


async function getEventFromLocalSource() {
    return LocalSource.getEvent()
}

async function getEvent() {
    let response = null
    try {
        response = await getEventFromLocalSource()
    } catch (err) {
        response = { error: 1, status: 500, data: t('errors.eventFailed') }
    }
    return response
}

async function editEventFromLocalSource(event) {
    return LocalSource.editEvent(event)
}

async function editEvent(event) {
    let response = null
    try {
        response = await editEventFromLocalSource(event)
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de la modification de l'événement" }
    }
    return response
}

export default {
    getEvent,
    editEvent
}