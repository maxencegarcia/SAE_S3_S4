import LocalSource from "./Localsource/Localsource.comment.service.js";

async function getCommentsFromLocalSource(offeringId) {
    return LocalSource.getComments(offeringId)
}

async function getComments(offeringId) {
    let response = null
    try {
        response = await getCommentsFromLocalSource(offeringId)
    } catch (err) {
        response = { error: 1, status: 500, data: "Erreur lors de la lecture des commentaires" }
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
        response = { error: 1, status: 500, data: "Erreur lors de l'enregistrement du commentaire" }
    }
    return response
}

export default {
    getComments,
    createComment
}