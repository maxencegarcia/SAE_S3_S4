const authService = require("../services/auth")
const userService = require("../services/user")
const { deleteSession } = require("../services/session")
const { sendOk } = require("../utils/response")

async function login(req, res) {
    const session = await authService.login(req.body.login, req.body.password)
    sendOk(res, { session })
}

async function register(req, res) {
    const user = await userService.register(req.body)
    sendOk(res, { user }, 201)
}

function logout(req, res) {
    deleteSession(req.query.session)
    sendOk(res, null)
}

module.exports = { login, register, logout }
