import {physicalVisits as dataPhysicalVisits} from "../../data/physical-visits.js"
import {loadFromLocalStorage, saveToLocalStorage, storageKeys} from "../../utils/storage.js"
import {offeringType, userRoles} from "../../constants/data-constants.js";
import LocalSourceOfferingsService from "./Localsource.offering.service.js"
import {errorResponse, isErrorResponse, okResponse} from "../../utils/response.js";
import LocalsourceUserService from "./Localsource.user.service.js";
import { t } from '../../i18n/index.js'
import {isIsoDate} from "../../utils/date.js";

const physicalVisits = loadFromLocalStorage(storageKeys.PHYSICAL_VISITS, dataPhysicalVisits)

let nextPhysicalVisitId = physicalVisits.reduce((max, v) => Math.max(max, v.id), 0) + 1;

function savePhysicalVisits() {
    saveToLocalStorage(storageKeys.PHYSICAL_VISITS, physicalVisits);
}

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

async function canManagePhysicalVisitOffering(offeringId) {
    offeringId=Number(offeringId);
    if ( !Number.isInteger(offeringId))
        return errorResponse(400, t('errors.invalidId'));

    const userResponse = await LocalsourceUserService.getCurrentUser();
    if (isErrorResponse(userResponse))
        return userResponse;
    const user = userResponse.data;

    const offeringResponse = await getPhysicalVisitsOffering(offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;
    const offering = offeringResponse.data;

    if (!(user.role ===userRoles.PROVIDER && user.id === offering.userId) && user.role !== userRoles.ORGANIZER)
        return errorResponse(403, t('errors.visitForbidden'))

    return okResponse(offeringResponse.data);
}

async function getPhysicalVisitById(offeringId, physicalVisitId) {
    offeringId = Number(offeringId);
    if (!Number.isInteger(offeringId))
        return errorResponse(400, t('errors.invalidId'));

    physicalVisitId = Number(physicalVisitId);
    if (!Number.isInteger(physicalVisitId))
        return errorResponse(400, t('errors.invalidId'));

    const offeringResponse = await getPhysicalVisitsOffering(offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;
    const offering = offeringResponse.data;

    const authorizationResponse = await LocalsourceUserService.requireSelfOrOrganizer(offering.userId);
    if (isErrorResponse(authorizationResponse))
        return authorizationResponse;

    const physicalVisit = physicalVisits.find( p => (p.offeringId === offeringId&& p.id === physicalVisitId ));
    if (!physicalVisit)
        return errorResponse(404, t("errors.visitNotFound"));

    return okResponse({...physicalVisit});
}

async function getPhysicalVisits(offeringId) {
    offeringId = Number(offeringId);
    if (!Number.isInteger(offeringId))
        return errorResponse(400, t('errors.invalidId'));

    const offeringResponse = await getPhysicalVisitsOffering(offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    const visits = physicalVisits
        .filter(v => v.offeringId === offeringId)
        .map(v => ({ ...v }))
        .sort((a, b) => b.visitedAt.localeCompare(a.visitedAt));

    return okResponse(visits);
}

async function createPhysicalVisit(offeringId, {number, visitedAt}) {
    const offeringResponse = await canManagePhysicalVisitOffering(offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    number = Number(number);
    if ( !Number.isInteger(number) || number<=0)
        return errorResponse(400, t('errors.visitorsMin'));

    if (visitedAt === undefined) {
        visitedAt = new Date().toISOString();
    }
    else if (!isIsoDate(visitedAt))
        return errorResponse(400, t('common.invalidDate'));

    const physicalVisit = {
        id : nextPhysicalVisitId++,
        offeringId,
        visitedAt,
        number
    }

    physicalVisits.push(physicalVisit);
    saveToLocalStorage(storageKeys.PHYSICAL_VISITS, physicalVisits);
    return okResponse({...physicalVisit});
}

async function editPhysicalVisit(offeringId, physicalVisitId, {number, visitedAt}) {
    offeringId = Number(offeringId);
    if ( !Number.isInteger(offeringId))
        return errorResponse(400, t('errors.invalidId'));

    physicalVisitId = Number(physicalVisitId);
    if ( !Number.isInteger(physicalVisitId))
        return errorResponse(400, t('errors.invalidId'));
    const offeringResponse = await canManagePhysicalVisitOffering(offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    const physicalVisit = physicalVisits.find(p => (p.offeringId === offeringId && p.id === physicalVisitId));
    if (!physicalVisit)
        return errorResponse(404, t("errors.visitNotFound"));

    number = number!==undefined ? Number(number) : physicalVisit.number ;
    visitedAt = visitedAt!==undefined ? visitedAt : physicalVisit.visitedAt;
    if ( !Number.isInteger(number) || number<=0)
        return errorResponse(400, t('errors.visitorsMin'));
    if (!isIsoDate(visitedAt))
        return errorResponse(400, t('common.invalidDate'));

    physicalVisit.number = number;
    physicalVisit.visitedAt = visitedAt;
    savePhysicalVisits();
    return okResponse({...physicalVisit});
}

async function deletePhysicalVisit(offeringId, physicalVisitId) {
    const offeringResponse = await canManagePhysicalVisitOffering(offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    physicalVisitId = Number(physicalVisitId);
    if ( !Number.isInteger(physicalVisitId))
        return errorResponse(400, t('errors.invalidId'));

    const index = physicalVisits.findIndex(p => {return p.offeringId === offeringId && p.id === physicalVisitId});
    if (index === -1)
        return errorResponse(404, t("errors.visitNotFound"));

    physicalVisits.splice(index, 1);
    savePhysicalVisits();
    return okResponse(offeringId);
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
    getPhysicalVisitById,
    getPhysicalVisits,
    createPhysicalVisit,
    editPhysicalVisit,
    deletePhysicalVisit
}

