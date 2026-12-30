const { Router } = require("express")
const providerController = require("../controllers/provider")
const { requireSession } = require("../middleware/requireSession")
const requireRole = require("../middleware/requireRole")

const router = Router()

router.get("/", providerController.getProviders)
router.get("/:id", providerController.getProviderById)
router.post("/", requireSession, requireRole("organizer"), providerController.createProvider)
router.patch("/:id", requireSession, providerController.updateProvider)
router.delete("/:id", requireSession, requireRole("organizer"), providerController.deleteProvider)

module.exports = router
