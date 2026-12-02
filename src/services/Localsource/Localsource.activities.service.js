import { locations } from '../../data/activities.js'
import {activities as dataActivities} from "../../data/activities.js";
import {participations as dataParticipations} from "../../data/users.js";
import LocalsourceUserService from "./Localsource.user.service.js";
import {okResponse, errorResponse} from "../../utils/response.js";

let participations=[...dataParticipations]
let activities = [...dataActivities]

let ACTIVITY_ID_INCREMENT=activities.length;






export async function getLocations() {
    return okResponse(locations)
}

export async function getActivities() {
    return okResponse([...activities]);
}

export async function getProviderActivities() {
    const user = await LocalsourceUserService.requireRole('presta')
    if (!user) return errorResponse(403, 'Accès refusé')
    const userActivities = participations
        .filter(l => String(l.providerId) === String(user.id))
        .map(l => {
            const p = activities.find(p => p.id === l.activityId)
            return { ...p, status: l.statut }
        })

    return okResponse(userActivities)
}

export async function addActivity({ name, type, description, date, timeSlot,  locationId  } ) {
    const user = await LocalsourceUserService.requireRole('orga')
    if (!user) return errorResponse(403, 'Accès refusé')

    const activityId = ++ACTIVITY_ID_INCREMENT
    activities.push({
        id: activityId,
        name: name,
        type,
        image: null,
        layout: null,
        description : description,
        startDate: date,
        endDate: date,
        timeSlot: timeSlot,
        locationId: Number(locationId)
    })

    return okResponse({ activityId })
}

export async function removeActivityIdOccurencesFromParticipations(id) {
    let i=0;
    while (i<participations.length) {
        if (participations[i].activityId===id) {
            participations.splice(i, 1);
        }
        else {
            i++;
        }
    }
}

export async function removeActivity(id) {
    const user = LocalsourceUserService.requireRole("orga");
    if (!user)
        return [];
    for (let i=0; i<activities.length; i++) {
        if (activities[i].id===id) {
            activities.splice(i,1);
            await removeActivityIdOccurencesFromParticipations(id);
            return okResponse("Prestation supprimée");
        }
    }
    return errorResponse(404, "Prestation inexistante");
}

export default {
    getActivities,
    getProviderActivities,
    addActivity,
    removeActivity,
    getLocations
};