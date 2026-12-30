const { Router } = require("express")
const needController = require("../controllers/need")

const router = Router()

router.get("/", needController.getNeeds)

module.exports = router
