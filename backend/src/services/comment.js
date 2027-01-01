const db = require("../config/db");
const {getOfferingById} = require("./offering");
const {userRoles, offeringTypes} = require("../utils/constants");
const HttpError = require("../utils/http-error");
const {requireOwnerOrOrganizer} = require("./offering-access");
const {parseString, parseInteger, MAX_TEXT} = require("../utils/validate");

async function getCommentById(offeringId, commentId, user) {
    const offering = await getOfferingById(offeringId, user);
    if (offering.type !== offeringTypes.GUESTBOOK)
        throw new HttpError(400, "SERVICE_COMMENTAIRES_REQUIS", `Le service d'id ${offeringId} n'est pas un service de type 'commentaires'`);

    const [rows] = await db.execute(`SELECT id, offering_id as offeringId, author, message, rating, created_at as createdAt
                                     FROM comments
                                     WHERE id = ? AND offering_id = ?`, [commentId, offeringId]);
    if (!rows[0])
        throw new HttpError(404, "COMMENTAIRE_INTROUVABLE", `Aucun commentaire portant l'id ${commentId} n'est lié au service portant l'id ${offeringId}`);

    return rows[0];
}

async function getComments(offeringId, user) {
    // we load the offering to check if it exists
    const offering = await getOfferingById(offeringId, user);
    if (offering.type !== offeringTypes.GUESTBOOK)
        throw new HttpError(400, "SERVICE_COMMENTAIRES_REQUIS", `Le service d'id ${offeringId} n'est pas un service de type 'commentaires'`);

    const [rows] = await db.execute(`SELECT id, offering_id as offeringId, author, message, rating, created_at as createdAt
                                     FROM comments
                                     WHERE offering_id = ?`, [offeringId]);
    return rows;
}

async function createComment(offeringId, {author, message, rating}, user) {
    const offering = await getOfferingById(offeringId, user);
    if (offering.type !== offeringTypes.GUESTBOOK)
        throw new HttpError(400,"TYPE_DE_SERVICE_INVALIDE","Ce service n'est pas un service de commentaires")
    const values = [
        offeringId,
        parseString(author, "author", 100),
        parseString(message, "message", MAX_TEXT),
        parseInteger(rating, "rating", 1, 5)
    ]
    const [result] = await db.execute(`
        INSERT INTO comments(offering_id, author, message, rating) 
        VALUES (?,?,?,?)`, values);

    return await getCommentById(offeringId,result.insertId, user);
}

async function deleteComment(offeringId, commentId, user) {
    const offering = await getOfferingById(offeringId, user);
    requireOwnerOrOrganizer(offering, user)

    await getCommentById(offeringId, commentId, user)

    await db.execute("DELETE FROM comments WHERE id = ? and offering_id = ?", [commentId, offeringId]);
}

module.exports = {getCommentById, getComments, deleteComment, createComment}

