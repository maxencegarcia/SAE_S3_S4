const { Router } = require("express")
const authController = require("../controllers/auth")
const { requireSession } = require("../middleware/requireSession")

const router = Router()

router.post("/login", authController.login)
router.post("/register", authController.register)
router.post("/logout", requireSession, authController.logout)

module.exports = router
