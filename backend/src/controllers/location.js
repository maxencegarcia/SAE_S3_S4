const locationService = require("../services/location")
const parseId = require("../utils/parse-id")
const { sendOk } = require("../utils/response")

async function getLocations(req, res) {
    const locations = await locationService.getLocations()
    sendOk(res, { locations })
}

async function updateLocation(req, res) {
    const location = await locationService.updateLocation(parseId(req.params.id), req.body)
    sendOk(res, { location })
}

module.exports = { getLocations, updateLocation }
