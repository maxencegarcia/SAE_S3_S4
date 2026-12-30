import {offerings as dataOfferings, locations as dataLocations} from "../../data/offerings.js";
import {participations as dataParticipation} from "../../data/users.js";
import LocalsourceUserService, {internalGetCurrentUser} from "./Localsource.user.service.js";
import {okResponse, errorResponse, isErrorResponse} from "../../utils/response.js";
import {userRoles} from "../../constants/data-constants.js";
import {loadFromLocalStorage, saveToLocalStorage, storageKeys} from "../../utils/storage.js"
import {addProviderNeeds, setProviderNeeds} from "./LocalSource.provider.service.js";

const participations = loadFromLocalStorage(storageKeys.PARTICIPATIONS, dataParticipation)
const offerings = loadFromLocalStorage(storageKeys.OFFERINGS, dataOfferings)
const locations = loadFromLocalStorage(storageKeys.LOCATIONS, dataLocations)

// Anciennes données enregistrées dans le navigateur : serviceIds -> needIds
offerings.forEach(o => {
    o.needIds ??= o.serviceIds ?? []
    delete o.serviceIds
})

// À appeler après chaque modification du tableau correspondant
function saveParticipations() {
    saveToLocalStorage(storageKeys.PARTICIPATIONS, participations)
}

function saveOfferings() {
    saveToLocalStorage(storageKeys.OFFERINGS, offerings)
}

function saveLocations() {
    saveToLocalStorage(storageKeys.LOCATIONS, locations)
}

function offeringIsAccessible(offering) {
    const session = internalGetCurrentUser();
    return (offering.isActive && offering.isPublic) || (session && (session.role === userRoles.ORGANIZER ||
        session.role === userRoles.PROVIDER && session.id === offering.userId ));
}

export async function getLocations() {
    return okResponse(locations.map(l => ({ ...l })))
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
        return errorResponse(403, 'Accès refusé');

    const providerOfferings = offerings
        .filter(o => o.providerId === user.id)
        .map(o => ({ ...o }));

    return okResponse(providerOfferings);
}
export async function modifyOferringNeeds(id, listeIdsNeeds) {
    const newofferings = offerings.find(a => a.id === id);
    if (!newofferings)
        return errorResponse(404, 'offre pas trouvé');
    newofferings.needIds = listeIdsNeeds;
    saveOfferings();
    addProviderNeeds(newofferings.userId, listeIdsNeeds);
    return okResponse({...newofferings});
}

export async function modifyProviderNeeds(userId, needIds) {
    const session = internalGetCurrentUser();
    if (session?.role !== userRoles.PROVIDER || session.id !== userId)
        return errorResponse(403, 'Accès refusé');

    const response = setProviderNeeds(userId, needIds);
    if (isErrorResponse(response))
        return response;

    offerings
        .filter(o => o.userId === userId)
        .forEach(o => o.needIds = o.needIds.filter(id => needIds.includes(id)));
    saveOfferings();
    return response;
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
    return authorized ? okResponse(offering) : errorResponse(403, "Vous devez être le prestataire concerné pour y accéder");
}

// intern service
async function internGetOfferingById(offeringId) {
    offeringId = Number(offeringId);
    if (!Number.isInteger(offeringId))
        return errorResponse(400, "Identifiant de service invalide");

    const result = offerings.find(o => o.id === offeringId);
    return result ? okResponse({...result}) : errorResponse(404, "Aucun service portant cet id");
}

export default {
    getLocations,
    getOfferings,
    getProviderOfferings,
    modifyOferringNeeds,
    modifyProviderNeeds,
    getOfferingById
}