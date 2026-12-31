import {comments as dataComments} from "../../data/comments.js";
import {loadFromLocalStorage, saveToLocalStorage, storageKeys} from "../../utils/storage.js";
import {errorResponse, isErrorResponse, okResponse} from "../../utils/response.js";
import {offeringType} from "../../constants/data-constants.js";
import LocalSourceOfferingsService, {getOfferings} from "./Localsource.offering.service.js";
import { t } from '../../i18n/index.js'

const comments = loadFromLocalStorage(storageKeys.COMMENTS, dataComments);

let nextCommentId = comments.reduce((max, c) => Math.max(max, c.id), 0) + 1;

function saveComments() {
    saveToLocalStorage(storageKeys.COMMENTS, comments);
}

async function getCommentsOffering(offeringId) {
    const offeringResponse = await LocalSourceOfferingsService.getOfferingById(offeringId);

    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    const offering = offeringResponse.data;
    if (offering.type !== offeringType.COMMENTS)
        return errorResponse(400, t('errors.notCommentsOffering'));

    return okResponse(offering);
}

async function getComments(offeringId) {
    offeringId = Number(offeringId);
    if (!Number.isInteger(offeringId))
        return errorResponse(400, t('errors.invalidId'));

    const offeringResponse = await getCommentsOffering(offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    return okResponse(comments
        .filter( c => (c.offeringId === offeringId))
        .map( c => ({...c}))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    )

}

function validComment(author, message, rating) {
    const authorTrim = author?.trim();
    if (!authorTrim)
        return errorResponse(400, t('errors.authorRequired'));

    const messageTrim = message?.trim();
    if (!messageTrim)
        return errorResponse(400,t('errors.messageRequired'));

    rating = Number(rating)
    if (!Number.isInteger(rating) || rating<1 || rating>5)
        return errorResponse(400,t('errors.invalidRating'));

    return okResponse({ author: authorTrim, message: messageTrim, rating });
}
async function createComment(offeringId, author, message, rating) {
    offeringId = Number(offeringId);
    if (!Number.isInteger(offeringId))
        return errorResponse(400, t('errors.invalidId'));

    const offeringResponse = await getCommentsOffering(offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    const validation = validComment(author, message, rating);
    if (isErrorResponse(validation))
        return validation

    const added ={id : nextCommentId++, offeringId , ...validation.data, createdAt : new Date().toISOString() };
    comments.push(added);
    saveComments()
    return okResponse({...added});
}

export default {
    getCommentsOffering,
    getComments,
    createComment
}