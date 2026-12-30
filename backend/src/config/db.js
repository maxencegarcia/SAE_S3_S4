const mysql = require("mysql2/promise")

const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port : Number(process.env.DB_PORT) || 3306,
    timezone: 'Z' // dates stockeees en UTC
})

module.exports = db