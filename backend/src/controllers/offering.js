const offeringService = require('../services/offering')
const parseId = require("../utils/parse-id")
const {sendOk} = require("../utils/response");

async function getOffering(req, res, next) {
    const id = parseId(req.params.id);
    const offering = await  offeringService.getOfferingById(id, req.user);

    sendOk(res , {offering});
}

async function getOfferings(req, res, next) {
    const offerings = await offeringService.getOfferings(req.user);
    sendOk(res, {offerings});
}

async function postOffering(req, res, next) {
    const offering = await offeringService.createOffering(req.body, req.user);
    sendOk(res, {offering}, 201);
}

async function patchOffering(req, res, next) {
    const id = parseId(req.params.id);
    const offering = await offeringService.updateOffering(id, req.body, req.user);
    sendOk(res, {offering});
}


module.exports = {getOffering, getOfferings, postOffering, patchOffering}
