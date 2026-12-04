import { locations } from '../../data/offerings.js'
import {offerings as dataOfferings} from "../../data/offerings.js";
import {participations as dataParticipation, userRoles} from "../../data/users.js";
import LocalsourceUserService from "./Localsource.user.service.js";
import {okResponse, errorResponse} from "../../utils/response.js";

let participations=[...dataParticipation]
let offerings = [...dataOfferings]

let ACTIVITY_ID_INCREMENT=offerings.length;

export async function getLocations() {
    return okResponse(locations)
}

export async function getOfferings() {
    return okResponse([...offerings]);
}

export async function getProviderOfferings() {
    const user = await LocalsourceUserService.getUserWithRole(userRoles.PROVIDER);
    if (!user)
        return errorResponse(403, 'Accès refusé');

    const providerOfferings = offerings
        .filter(o => o.providerId === user.id)
        .map(o => ({ ...o }));

    return okResponse(providerOfferings);
}

export default {
    getLocations,
    getOfferings,
    getProviderOfferings
}
