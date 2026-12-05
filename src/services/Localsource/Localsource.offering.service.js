import { locations } from '../../data/offerings.js'
import {offerings as dataOfferings} from "../../data/offerings.js";
import {participations as dataParticipation} from "../../data/users.js";
import LocalsourceUserService from "./Localsource.user.service.js";
import {okResponse, errorResponse} from "../../utils/response.js";
import {userRoles} from "../../constants/data-constants.js";

let participations=[...dataParticipation]
let offerings = [...dataOfferings]

export async function getLocations() {
    return okResponse(locations)
}

export async function getOfferings() {
    return okResponse([...offerings]);
}

export async function getProviderOfferings() {
    const user = await LocalsourceUserService.requireRole(userRoles.PROVIDER);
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
