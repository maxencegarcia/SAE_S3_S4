const parseId = require("../utils/parse-id")
const { sendOk } = require("../utils/response")
const commentService = require("../services/comment")
const {parseString, MAX_TEXT, parseInteger} = require("../utils/validate");

async function getComment(req, res, next) {
    const offeringId = parseId(req.params.offeringId)
    const commentId = parseId(req.params.commentId);

    const comment = await commentService.getCommentById(offeringId, commentId, req.user);
    sendOk(res, {comment});
}

async function getComments(req, res, next) {
    const offeringId = parseId(req.params.offeringId);

    const comments = await commentService.getComments(offeringId, req.user);
    sendOk(res, {comments})
}

async function postComment(req, res, next) {
    const offeringId = parseId(req.params.offeringId)

    const comment = await commentService.createComment(offeringId, req.body, req.user);
    sendOk(res, {comment}, 201);
}

async function deleteComment(req, res, next) {
    const offeringId = parseId(req.params.offeringId);
    const commentId = parseId(req.params.commentId);
    await commentService.deleteComment(offeringId, commentId, req.user);
    sendOk(res, {id : commentId})
}

module.exports = {getComment, getComments, postComment, deleteComment};