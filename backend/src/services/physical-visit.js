const db = require("../config/db");
const offeringService = require("./offering")
const HttpError = require('../utils/http-error')
const {requireOwnerOrOrganizer, requireType} = require("./offering-access");
const {parseInteger, parseDate} = require("../utils/validate")
const {offeringTypes} = require("../utils/constants")

async function getPhysicalVisitById(offeringId, physicalVisitId, user) {
    const offering = await offeringService.getOfferingById(offeringId, user);
    requireType(offering, offeringTypes.PHYSICAL_VISITS);

    const [rows] = await db.execute(` SELECT id, offering_id as offeringId, visited_at as visitedAt, number FROM physical_visits
                                      WHERE id=? AND offering_id = ?`, [physicalVisitId, offeringId]);

    if (!rows[0])
        throw new HttpError(404,"VISITE_PHYSIQUE_INTROUVABLE", `Aucune visite physique portant l'id ${physicalVisitId} lié au service de visite physique d'id ${offeringId}`)

    return rows[0]
}
async function getPhysicalVisits(offeringId, user) {
    const offering = await offeringService.getOfferingById(offeringId, user);
    requireType(offering, offeringTypes.PHYSICAL_VISITS);

    const [rows] = await db.execute(` SELECT id, offering_id as offeringId, visited_at as visitedAt, number FROM physical_visits
                                      WHERE offering_id = ?`, [offeringId]);

    return rows;
}

async function createPhysicalVisit(offeringId, {number, visitedAt}, user){
    const offering = await offeringService.getOfferingById(offeringId, user);
    await requireOwnerOrOrganizer(offering, user);
    requireType(offering, offeringTypes.PHYSICAL_VISITS)

    const values = [
        offeringId,
        parseInteger(number, "number", 1),
        visitedAt ? parseDate(visitedAt, "visitedAt") : new Date()
    ]
    const [result] = await db.execute(`  INSERT INTO physical_visits(offering_id, number, visited_at) 
                        VALUES (?, ?, ?)`, values);

    return await getPhysicalVisitById(offeringId, result.insertId, user);
}

async function editPhysicalVisit(offeringId, physicalVisitId, {number, visitedAt} ,user){
    const offering = await offeringService.getOfferingById(offeringId, user);
    await requireOwnerOrOrganizer(offering, user);
    requireType(offering, offeringTypes.PHYSICAL_VISITS);

    const physicalVisit = await getPhysicalVisitById(offeringId, physicalVisitId, user);

    const values = [
        number!==undefined ? parseInteger(number, "number", 1 ) : physicalVisit.number,
        visitedAt ? parseDate(visitedAt, "visitedAt") : physicalVisit.visitedAt,
        physicalVisitId,
        offeringId
    ]

    await db.query(`
        UPDATE physical_visits 
        SET number = ?, visited_at = ? 
        WHERE id = ? and offering_id = ?`,
        values);

    return await getPhysicalVisitById(offeringId, physicalVisitId, user);
}

async function deletePhysicalVisit(offeringId, physicalVisitId, user) {
    const offering = await offeringService.getOfferingById(offeringId, user);
    await requireOwnerOrOrganizer(offering, user);
    requireType(offering, offeringTypes.PHYSICAL_VISITS);

    const values = [ physicalVisitId, offeringId]
    const [result] = await db.execute(`DELETE FROM physical_visits 
                      WHERE id = ? AND offering_id = ?`,values);

    if (result.affectedRows === 0)
        throw new HttpError(404, "VISITE_PHYSIQUE_INEXISTANTE",
            `Aucune visite physique d'id ${physicalVisitId} associée à un service d'enregistrement d'id ${offeringId}`);


}

module.exports = {getPhysicalVisits, getPhysicalVisitById, createPhysicalVisit, editPhysicalVisit, deletePhysicalVisit};