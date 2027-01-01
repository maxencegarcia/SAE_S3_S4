const { Router } = require("express")
const { requireSession, optionalSession} = require("../middleware/requireSession")
const offeringController = require("../controllers/offering")
const router = Router()

router.get("", optionalSession, offeringController.getOfferings);
router.get("/:id", optionalSession, offeringController.getOffering);

router.post("", requireSession, offeringController.postOffering)

router.patch("/:id", requireSession, offeringController.patchOffering )

module.exports = router;