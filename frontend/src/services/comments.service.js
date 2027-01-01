import LocalSource from "./Localsource/Localsource.comment.service.js";
import { t } from '../i18n/index.js'

async function getCommentsFromLocalSource(offeringId) {
    return LocalSource.getComments(offeringId)
}

async function getComments(offeringId) {
    let response = null
    try {
        response = await getCommentsFromLocalSource(offeringId)
    } catch (err) {
        response = { error: 1, status: 500, data: t('errors.commentsFailed') }
    }
    return response
}

async function createCommentFromLocalSource(offeringId, author, message, rating) {
    return LocalSource.createComment(offeringId, author, message, rating)
}

async function createComment(offeringId, author, message, rating) {
    let response = null
    try {
        response = await createCommentFromLocalSource(offeringId, author, message, rating)
    } catch (err) {
        response = { error: 1, status: 500, data: t('errors.createCommentFailed') }
    }
    return response
}

async function deleteCommentFromLocalSource(offeringId, commentId) {
    return LocalSource.deleteComment(offeringId, commentId)
}

async function deleteComment(offeringId, commentId) {
    let response = null
    try {
        response = await deleteCommentFromLocalSource(offeringId, commentId)
    } catch (err) {
        response = { error: 1, status: 500, data: t('errors.deleteCommentFailed') }
    }
    return response
}

export default {
    getComments,
    createComment,
    deleteComment
}