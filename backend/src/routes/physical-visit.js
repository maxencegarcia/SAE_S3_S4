const { Router } = require("express");
const physicalVisitController = require("../controllers/physical-visit");
const { requireSession, optionalSession} = require("../middleware/requireSession");

const router = Router()

router.get("/:offeringId/physical-visits", optionalSession, physicalVisitController.getPhysicalVisits);
router.get("/:offeringId/physical-visits/:physicalVisitId", optionalSession, physicalVisitController.getPhysicalVisitById);

router.post("/:offeringId/physical-visits", requireSession ,physicalVisitController.postPhysicalVisit)

router.patch("/:offeringId/physical-visits/:physicalVisitId", requireSession ,physicalVisitController.patchPhysicalVisit)

router.delete("/:offeringId/physical-visits/:physicalVisitId", requireSession ,physicalVisitController.deletePhysicalVisit)

module.exports = router;