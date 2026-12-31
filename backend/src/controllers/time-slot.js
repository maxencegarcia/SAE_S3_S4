const timeSlotService = require("../services/time-slot")
const parseId = require("../utils/parse-id")
const { sendOk } = require("../utils/response")

async function getTimeSlots(req, res) {
    const timeSlots = await timeSlotService.getTimeSlots(parseId(req.params.id), req.user)
    sendOk(res, { timeSlots })
}

async function createTimeSlot(req, res) {
    const timeSlot = await timeSlotService.createTimeSlot(parseId(req.params.id), req.body, req.user)
    sendOk(res, { timeSlot }, 201)
}

async function updateTimeSlot(req, res) {
    const timeSlot = await timeSlotService.updateTimeSlot(parseId(req.params.id), req.body, req.user)
    sendOk(res, { timeSlot })
}

async function deleteTimeSlot(req, res) {
    const id = parseId(req.params.id)
    await timeSlotService.deleteTimeSlot(id, req.user)
    sendOk(res, { id })
}

module.exports = { getTimeSlots, createTimeSlot, updateTimeSlot, deleteTimeSlot }
