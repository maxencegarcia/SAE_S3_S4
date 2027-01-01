const physicalVisitService = require("../services/physical-visit");
const parseId = require ("../utils/parse-id");
const {sendOk} = require("../utils/response");

async function getPhysicalVisits(req, res) {
    const offeringId = parseId(req.params.offeringId);
    const physicalVisits = await physicalVisitService.getPhysicalVisits(offeringId, req.user);
    sendOk(res, {physicalVisits})
}

async function getPhysicalVisitById(req, res) {
    const offeringId = parseId(req.params.offeringId);
    const physicalVisitId = parseId(req.params.physicalVisitId);
    const physicalVisit = await physicalVisitService.getPhysicalVisitById(offeringId, physicalVisitId, req.user);
    sendOk(res, {physicalVisit});
}

async function postPhysicalVisit(req, res) {
    const offeringId = parseId(req.params.offeringId);
    const physicalVisit = await physicalVisitService.createPhysicalVisit(offeringId, req.body, req.user);
    sendOk(res, {physicalVisit}, 201)
}

async function patchPhysicalVisit(req, res) {
    const offeringId = parseId(req.params.offeringId);
    const physicalVisitId = parseId(req.params.physicalVisitId);
    const physicalVisit = await physicalVisitService.editPhysicalVisit(offeringId, physicalVisitId, req.body,  req.user);
    sendOk(res, {physicalVisit});
}

async function deletePhysicalVisit(req, res) {
    const offeringId = parseId(req.params.offeringId);
    const physicalVisitId = parseId(req.params.physicalVisitId);
    await physicalVisitService.deletePhysicalVisit(offeringId, physicalVisitId, req.user);
    sendOk(res, {id : physicalVisitId});
}

module.exports = {getPhysicalVisits, getPhysicalVisitById, postPhysicalVisit, patchPhysicalVisit, deletePhysicalVisit};