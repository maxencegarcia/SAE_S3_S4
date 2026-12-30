const needService = require("../services/need")
const { sendOk } = require("../utils/response")

async function getNeeds(req, res) {
    const needs = await needService.getNeeds()
    sendOk(res, { needs })
}

module.exports = { getNeeds }
