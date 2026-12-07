import {
    activityRequests as dataActivityRequests,
    rejectedActivityRequests as dataRejectedActivityRequests
} from "../../data/activity-requests.js";
import LocalsourceUserService from "./Localsource.user.service.js";
import LocalsourceActivityService from "./Localsource.activities.service.js";
import { errorResponse, okResponse } from "../../utils/response.js";

const activityRequests = [...dataActivityRequests];
const rejectedActivityRequests = [...dataRejectedActivityRequests];

let nextActivityRequestId = activityRequests.length + rejectedActivityRequests.length + 1;

async function checkOrga() {
    const user = await LocalsourceUserService.requireRole('orga');
    return user ? null : errorResponse(403, 'Accès refusé');
}

function findRequestIndex(id) {
    return activityRequests.findIndex(r => r.id === Number(id));
}

export async function offerActivity({ providerName, email, activityName, type, date, timeSlot, locationId, description, image }) {
    const id = nextActivityRequestId++;
    activityRequests.push({
        id,
        activityName,
        providerName,
        email,
        type,
        date,
        timeSlot,
        locationId: Number(locationId),
        description,
        image
    });
    return okResponse({ id });
}

export async function rejectActivityRequest(activityRequestId) {
    const forbidden = await checkOrga();
    if (forbidden)
        return forbidden;

    const index = findRequestIndex(activityRequestId);
    if (index === -1)
        return errorResponse(404, 'Aucune demande de prestation avec cet id');

    const [request] = activityRequests.splice(index, 1);
    rejectedActivityRequests.push(request);
    return okResponse({ id: request.id });
}

export async function acceptActivityRequest(activityRequestId) {
    const forbidden = await checkOrga();
    if (forbidden)
        return forbidden;

    console.log(activityRequestId)
    const index = findRequestIndex(activityRequestId);
    if (index === -1)
        return errorResponse(404, 'Aucune demande de prestation avec cet id');

    const request = activityRequests[index];
    await LocalsourceActivityService.addActivity({
        name: request.activityName,
        type: request.type,
        description : request.description,
        date: request.date,
        timeSlot: request.timeSlot,
        locationId: request.locationId
    });
    activityRequests.splice(index, 1);
    return okResponse({ id: request.id });
}

export async function getActivityRequests() {
    return okResponse([...activityRequests]);
}

export async function getRejectedActivityRequests() {
    return okResponse([...rejectedActivityRequests]);
}

export async function getActivityRequest(id) {
    const request = activityRequests.find(r => r.id === Number(id));
    if (!request)
        return errorResponse(404, 'Aucune demande de prestation avec cet id');
    return okResponse({ ...request });
}

export default {
    offerActivity,
    rejectActivityRequest,
    acceptActivityRequest,
    getActivityRequests,
    getRejectedActivityRequests,
    getActivityRequest
};