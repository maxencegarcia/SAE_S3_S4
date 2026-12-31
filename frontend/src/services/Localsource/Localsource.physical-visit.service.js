import {physicalVisits as dataPhysicalVisits} from "../../data/physical-visits.js"
import {loadFromLocalStorage, saveToLocalStorage, storageKeys} from "../../utils/storage.js"
import {offeringType, userRoles} from "../../constants/data-constants.js";
import LocalSourceOfferingsService from "./Localsource.offering.service.js"
import {errorResponse, isErrorResponse, okResponse} from "../../utils/response.js";
import LocalsourceUserService from "./Localsource.user.service.js";
import { t } from '../../i18n/index.js'

const physicalVisits = loadFromLocalStorage(storageKeys.PHYSICAL_VISITS, dataPhysicalVisits)

let CURRENT_PHYSICAL_VISIT_ID = physicalVisits.length+1;

async function getPhysicalVisitsOffering(offeringId) {
    const response = await LocalSourceOfferingsService.getOfferings();
    if (isErrorResponse(response))
        return response;

    const offerings = response.data;
    const physicalVisitsOffering = offerings.find(  o => o.id === offeringId && o.type===offeringType.PHYSICAL_VISITS_COUNT);

    if (!physicalVisitsOffering)
        return errorResponse(404, t('errors.notVisitsOffering'));

    return okResponse(physicalVisitsOffering);
}

async function createPhysicalVisit(offeringId, number) {
    offeringId=Number(offeringId);
    number = Number(number);
    const authorizationResponse = await LocalsourceUserService.requireRole(userRoles.PROVIDER);

    if (isErrorResponse(authorizationResponse))
        return authorizationResponse;

    const offeringResponse = await getPhysicalVisitsOffering(offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    const offering = offeringResponse.data;
    if (offering.userId !== authorizationResponse.data.id)
        return errorResponse(403, t('errors.visitForbidden'))

    if ( !Number.isInteger(number) || number<=0)
        return errorResponse(400, t('errors.visitorsMin'));

    if ( !Number.isInteger(offeringId))
        return errorResponse(400, t('errors.invalidId'));

    const physicalVisit = {
        id : CURRENT_PHYSICAL_VISIT_ID++,
        offeringId : offering.id,
        visitedAt : new Date().toISOString(),
        number : number
    }

    physicalVisits.push(physicalVisit);
    saveToLocalStorage(storageKeys.PHYSICAL_VISITS, physicalVisits);
    return okResponse({...physicalVisit});
}

async function getPhysicalVisits(offeringId) {
    offeringId = Number(offeringId);
    if (!Number.isInteger(offeringId))
        return errorResponse(400, t('errors.invalidId'));

    const offeringResponse = await getPhysicalVisitsOffering(offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    const offering = offeringResponse.data;

    const authorizationResponse = await LocalsourceUserService.requireSelfOrOrganizer(offering.userId);
    if (isErrorResponse(authorizationResponse))
        return authorizationResponse;

    const visits = physicalVisits
        .filter(v => v.offeringId === offeringId)
        .map(v => ({ ...v }))
        .sort((a, b) => b.visitedAt.localeCompare(a.visitedAt));

    return okResponse(visits);
}

async function getPhysicalVisitsCount(offeringId) {
    offeringId=Number(offeringId);
    if (!Number.isInteger(offeringId))
        return errorResponse(400,t('errors.invalidId'));

    const response = await getPhysicalVisits(offeringId);
    if (isErrorResponse(response))
        return response;

    const visits = response.data;
    let sum=0;

    for (const v of visits) {
        sum+=v.number;
    }
    return okResponse(sum);
}

export default {
    getPhysicalVisitsCount,
    createPhysicalVisit,
    getPhysicalVisits
}

