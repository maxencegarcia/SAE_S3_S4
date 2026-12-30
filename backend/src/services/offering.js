const db = require("../config/db")
const HttpError = require("../utils/http-error");

async function getOfferingById(id) {
    const [rows] = await db.execute("SELECT * FROM offerings WHERE id = ?", [id]);
    if (!rows[0])
        throw new HttpError(404, "PRESTATION_INTROUVABLE" ,`Aucun service portant l'id ${id}`);

    return rows[0];
}

module.exports = {getOfferingById}