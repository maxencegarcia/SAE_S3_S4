const { Router } = require("express")
const timeSlotController = require("../controllers/time-slot")
const { requireSession, optionalSession } = require("../middleware/requireSession")

// Créneaux d'un service, monté sur /api/offerings
const router = Router()

router.get("/:id/time-slots", optionalSession, timeSlotController.getTimeSlots)
router.post("/:id/time-slots", requireSession, timeSlotController.createTimeSlot)

module.exports = router
