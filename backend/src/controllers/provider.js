const providerService = require("../services/provider")
const parseId = require("../utils/parse-id")
const { sendOk } = require("../utils/response")

async function getProviders(req, res) {
    const providers = await providerService.getProviders()
    sendOk(res, { providers })
}

async function getProviderById(req, res) {
    const provider = await providerService.getProviderById(parseId(req.params.id))
    sendOk(res, { provider })
}

async function createProvider(req, res) {
    const provider = await providerService.createProvider(req.body)
    sendOk(res, { provider }, 201)
}

async function updateProvider(req, res) {
    const provider = await providerService.updateProvider(parseId(req.params.id), req.body, req.user)
    sendOk(res, { provider })
}

async function deleteProvider(req, res) {
    const id = parseId(req.params.id)
    await providerService.deleteProvider(id)
    sendOk(res, { id })
}

module.exports = { getProviders, getProviderById, createProvider, updateProvider, deleteProvider }
