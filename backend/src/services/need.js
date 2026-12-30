const db = require("../config/db")

async function getNeeds() {
    const [rows] = await db.execute("SELECT id, name FROM needs ORDER BY id")
    return rows
}

module.exports = { getNeeds }
