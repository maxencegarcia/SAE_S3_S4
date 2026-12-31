const { Router } = require("express")
const timeSlotController = require("../controllers/time-slot")
const reservationController = require("../controllers/reservation")
const { requireSession, optionalSession } = require("../middleware/requireSession")

const router = Router()

router.patch("/:id", requireSession, timeSlotController.updateTimeSlot)
router.delete("/:id", requireSession, timeSlotController.deleteTimeSlot)
router.get("/:id/reservations", requireSession, reservationController.getTimeSlotReservations)
router.post("/:id/reservations", optionalSession, reservationController.createReservation) // sans compte possible

module.exports = router
