import LocalSource from "./Localsource/Localsource.event.service.js";


async function getEventFromLocalSource() {
    return LocalSource.getEvent()
}

async function getEvent() {
    let response = null
    try {
        response = await getEventFromLocalSource()
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de la lecture de l'événement" }
    }
    return response
}

async function editEventFromLocalSource(title, presentation) {
    return LocalSource.editEvent(title, presentation)
}

async function editEvent(title, presentation) {
    let response = null
    try {
        response = await editEventFromLocalSource(title, presentation)
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de la modification de l'événement" }
    }
    return response
}

export default {
    getEvent,
    editEvent
}