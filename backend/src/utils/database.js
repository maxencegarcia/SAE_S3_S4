const db = require("../config/db")

/*
 * execute fn dans une transaction
 * dans fn, n'utiliser que la connexion reçue, jamais db
 */
async function withTransaction(fn) {
    const connection = await db.getConnection()
    try {
        await connection.beginTransaction()
        const result = await fn(connection)
        await connection.commit()
        return result
    } catch (err) {
        await connection.rollback()
        throw err
    } finally {
        connection.release()
    }
}

// remplace certaines erreurs sql par une HttpError
async function mapSqlErrors(promise, errorsByCode) {
    try {
        return await promise
    } catch (err) {
        throw errorsByCode[err.code] || err
    }
}

module.exports = { withTransaction, mapSqlErrors }
