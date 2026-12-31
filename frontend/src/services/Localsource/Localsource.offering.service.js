import {offerings as dataOfferings} from "../../data/offerings.js";
import LocalsourceUserService, {internalGetCurrentUser} from "./Localsource.user.service.js";
import {okResponse, errorResponse, isErrorResponse} from "../../utils/response.js";
import {userRoles} from "../../constants/data-constants.js";
import {loadFromLocalStorage, saveToLocalStorage, storageKeys} from "../../utils/storage.js"
import {computed} from "vue";
import { t } from '../../i18n/index.js'

const offerings = loadFromLocalStorage(storageKeys.OFFERINGS, dataOfferings)

// Anciennes données enregistrées dans le navigateur : serviceIds -> needIds
offerings.forEach(o => {
    o.needIds ??= o.serviceIds ?? []
    delete o.serviceIds
})

function saveOfferings() {
    saveToLocalStorage(storageKeys.OFFERINGS, offerings)
}

function offeringIsAccessible(offering) {
    const session = internalGetCurrentUser();
    return (offering.isActive && offering.isPublic) || (session && (session.role === userRoles.ORGANIZER ||
            session.role === userRoles.PROVIDER && session.id === offering.userId ));
}

export async function getOfferings() {
    return okResponse(offerings
        .filter( o => (offeringIsAccessible(o)))
        .map(o => ({ ...o }))
    );
}

export async function getProviderOfferings() {
    const user = await LocalsourceUserService.requireRole(userRoles.PROVIDER);
    if (!user)
        return errorResponse(403, t('errors.accessDenied'));

    const providerOfferings = offerings
        .filter(o => o.providerId === user.id)
        .map(o => ({ ...o }));

    return okResponse(providerOfferings);
}
export async function modifyOferringNeeds(id, listeIdsNeeds) {
    const newofferings = offerings.find(a => a.id === id);
    if (!newofferings)
        return errorResponse(404, t('errors.offeringNotFound'));
    newofferings.needIds = listeIdsNeeds;
    saveOfferings();
    return okResponse({...newofferings});
}
async function getOfferingById(offeringId) {
    const offeringResponse = await internGetOfferingById(offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    const offering = offeringResponse.data;
    const userResponse = await LocalsourceUserService.getCurrentUser();
    const user = !isErrorResponse(userResponse) ? userResponse.data : null;

    const authorized = (offering.isPublic && offering.isActive)
        || (user && (user.role === userRoles.ORGANIZER || (user.role === userRoles.PROVIDER && user.id === offering.userId)));
    return authorized ? okResponse(offering) : errorResponse(403, t('errors.offeringForbidden'));
}

// intern service
async function internGetOfferingById(offeringId) {
    offeringId = Number(offeringId);
    if (!Number.isInteger(offeringId))
        return errorResponse(400, t('errors.invalidId'));

    const result = offerings.find(o => o.id === offeringId);
    return result ? okResponse({...result}) : errorResponse(404, t('errors.offeringNotFound'));
}

export default {
    getOfferings,
    getProviderOfferings,
    modifyOferringNeeds,
    getOfferingById
}

