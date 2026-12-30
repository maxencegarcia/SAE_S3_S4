const userService = require("../services/user")
const parseId = require("../utils/parse-id")
const { sendOk } = require("../utils/response")

async function getUsers(req, res) {
    const users = await userService.getUsers()
    sendOk(res, { users })
}

async function getUserById(req, res) {
    const user = await userService.getUserById(parseId(req.params.id), req.user)
    sendOk(res, { user })
}

async function updateUser(req, res) {
    const user = await userService.updateUser(parseId(req.params.id), req.body, req.user)
    sendOk(res, { user })
}

async function deleteUser(req, res) {
    const id = parseId(req.params.id)
    await userService.deleteUser(id, req.user)
    sendOk(res, { id })
}

async function banUser(req, res) {
    const user = await userService.banUser(parseId(req.params.id), req.user)
    sendOk(res, { user })
}

async function unbanUser(req, res) {
    const user = await userService.unbanUser(parseId(req.params.id), req.user)
    sendOk(res, { user })
}

module.exports = { getUsers, getUserById, updateUser, deleteUser, banUser, unbanUser }
