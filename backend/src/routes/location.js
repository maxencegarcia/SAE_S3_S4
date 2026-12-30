const { Router } = require("express")
const locationController = require("../controllers/location")
const { requireSession } = require("../middleware/requireSession")
const requireRole = require("../middleware/requireRole")

const router = Router()

router.get("/", locationController.getLocations)
router.patch("/:id", requireSession, requireRole("organizer"), locationController.updateLocation)

module.exports = router
