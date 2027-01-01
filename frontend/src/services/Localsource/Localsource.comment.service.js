import {comments as dataComments} from "../../data/comments.js";
import {loadFromLocalStorage, saveToLocalStorage, storageKeys} from "../../utils/storage.js";
import {errorResponse, isErrorResponse, okResponse} from "../../utils/response.js";
import {offeringType} from "../../constants/data-constants.js";
import LocalSourceOfferingsService, {getOfferings} from "./Localsource.offering.service.js";
import { t } from '../../i18n/index.js'
import {requireSelfOrOrganizer} from "./Localsource.user.service.js";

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

    const MAX_COMMENTS_PER_MINUTE = 5;

    const oneMinuteAgo = Date.now() - 60_000;
    const recentComments = comments.filter(c => new Date(c.createdAt).getTime() > oneMinuteAgo);
    if (recentComments.length >= MAX_COMMENTS_PER_MINUTE)
        return errorResponse(429, t('errors.tooManyComments'));

    const validation = validComment(author, message, rating);
    if (isErrorResponse(validation))
        return validation

    const added ={id : nextCommentId++, offeringId , ...validation.data, createdAt : new Date().toISOString() };
    comments.push(added);
    saveComments()
    return okResponse({...added});
}

async function deleteComment(offeringId, commentId) {
    offeringId = Number(offeringId);
    if (!Number.isInteger(offeringId))
        return errorResponse(400, t('errors.invalidId'));

    commentId = Number(commentId);
    if (!Number.isInteger(commentId))
        return errorResponse(400, t('errors.invalidId'));

    const offeringResponse = await getCommentsOffering(offeringId);
    if (isErrorResponse(offeringResponse))
        return offeringResponse;

    const ownerResponse = await requireSelfOrOrganizer(offeringResponse.data.userId);
    if (isErrorResponse(ownerResponse))
        return ownerResponse;

    const index = comments.findIndex(c => (c.id === commentId && c.offeringId === offeringId));
    if (index===-1)
        return errorResponse(404, t("errors.commentNotFound"));

    comments.splice(index, 1);
    saveComments();

    return okResponse({id : commentId})
}

export default {
    getComments,
    createComment,
    deleteComment
}