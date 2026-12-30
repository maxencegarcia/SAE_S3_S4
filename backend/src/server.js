const express = require("express")
const cors = require("cors");

const app = express()

app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json())

app.listen(3000, () => console.log('API sur http://localhost:3000'))