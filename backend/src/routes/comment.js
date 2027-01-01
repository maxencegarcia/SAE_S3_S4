const { Router } = require("express")
const { requireSession, optionalSession } = require("../middleware/requireSession")
const commentController = require("../controllers/comment")
const router = Router()

router.get("/:offeringId/comments", optionalSession, commentController.getComments);
router.get("/:offeringId/comments/:commentId", optionalSession, commentController.getComment);

router.post("/:offeringId/comments",optionalSession, commentController.postComment);

router.delete("/:offeringId/comments/:commentId",requireSession, commentController.deleteComment);

module.exports = router
