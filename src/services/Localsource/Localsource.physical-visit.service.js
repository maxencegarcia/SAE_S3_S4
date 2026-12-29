import {physicalVisits as dataPhysicalVisits} from "../../data/physical-visits.js"
import {load_from_local_storage, save_to_local_storage, storageKeys} from "../../utils/storage.js"
import {offeringType, userRoles} from "../../constants/data-constants.js";
import LocalSourceOfferingsService from "./Localsource.offering.service.js"
import {errorResponse, isErrorResponse, okResponse} from "../../utils/response.js";
import LocalsourceUserService from "./Localsource.user.service.js";

const physicalVisits = load_from_local_storage(storageKeys.PHYSICAL_VISITS, dataPhysicalVisits)

let CURRENT_PHYSICAL_VISIT_ID = physicalVisits.length+1;

async function getProviderPhysicalVisitsOffering(providerId) {
    const response = await LocalSourceOfferingsService.getOfferings();
    if (isErrorResponse(response))
        return response;

    const offerings = response.data;
    const physicalVisitsOffering = offerings.find(  o => o.userId === providerId && o.type===offeringType.PHYSICAL_VISITS_COUNT);

    if (!physicalVisitsOffering)
        return errorResponse(404, "Le prestataire n'a pas de service de comptage de visites");

    return okResponse(physicalVisitsOffering);
}

async function getPhysicalVisitsCount(providerId) {
    providerId=Number(providerId);
    if (!Number.isInteger(providerId))
        return errorResponse(400,"Identifiant invalide pour le prestataire");

    const authorizationResponse = await LocalsourceUserService.requireSelfOrOrganizer(providerId);
    if (isErrorResponse(authorizationResponse))
        return authorizationResponse;

    const offeringResponse = await getProviderPhysicalVisitsOffering(providerId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    const physicalVisitsOffering = offeringResponse.data;

    let sum=0;
    for (const v of physicalVisits) {
        if (v.offeringId===physicalVisitsOffering.id) {
            sum+=v.number;
        }
    }

    return okResponse(sum);
}

async function createPhysicalVisit(number) {
    const authorizationResponse = await LocalsourceUserService.requireRole(userRoles.PROVIDER);

    if (isErrorResponse(authorizationResponse))
        return authorizationResponse;

    if ( !Number.isInteger(number) || number<=0)
        return errorResponse(400, "Il doit y avoir au moins un visiteur");

    const providerId = authorizationResponse.data.id;
    const offeringResponse = await getProviderPhysicalVisitsOffering(providerId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    const offering = offeringResponse.data;

    const physicalVisit = {
        id : CURRENT_PHYSICAL_VISIT_ID++,
        offeringId : offering.id,
        visitedAt : new Date().toISOString(),
        number : number
    }

    physicalVisits.push(physicalVisit);
    save_to_local_storage(storageKeys.PHYSICAL_VISITS, physicalVisits);
    return okResponse({...physicalVisit});
}

async function getPhysicalVisits(providerId) {
    providerId = Number(providerId);
    if (!Number.isInteger(providerId))
        return errorResponse(400, "Identifiant invalide pour le prestataire");

    const authorizationResponse = await LocalsourceUserService.requireSelfOrOrganizer(providerId);
    if (isErrorResponse(authorizationResponse))
        return authorizationResponse;

    const offeringResponse = await getProviderPhysicalVisitsOffering(providerId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    const offering = offeringResponse.data;

    const visits = physicalVisits
        .filter(v => v.offeringId === offering.id)
        .map(v => ({ ...v }))
        .sort((a, b) => b.visitedAt.localeCompare(a.visitedAt));

    return okResponse(visits);
}

export default {
    getPhysicalVisitsCount,
    createPhysicalVisit,
    getPhysicalVisits
}