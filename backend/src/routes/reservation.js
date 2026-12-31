const { Router } = require("express")
const reservationController = require("../controllers/reservation")
const { requireSession } = require("../middleware/requireSession")

const router = Router()

router.use(requireSession)

router.get("/", reservationController.getUserReservations)
router.delete("/:id", reservationController.deleteReservation)

module.exports = router
