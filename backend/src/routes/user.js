const { Router } = require("express")
const userController = require("../controllers/user")
const { requireSession } = require("../middleware/requireSession")
const requireRole = require("../middleware/requireRole")

const router = Router()

router.use(requireSession)

router.get("/", requireRole("organizer"), userController.getUsers)
router.get("/:id", userController.getUserById)
router.patch("/:id", userController.updateUser)
router.delete("/:id", userController.deleteUser)
router.put("/:id/ban", requireRole("organizer"), userController.banUser)
router.delete("/:id/ban", requireRole("organizer"), userController.unbanUser)

module.exports = router
