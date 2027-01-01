const fs = require("node:fs")
const path = require("node:path")
const express = require("express")
const cors = require("cors");
const swaggerUi = require("swagger-ui-express")
const YAML = require("yaml")
const { notFound, errorHandler } = require("./middleware/errorHandler")

const app = express()
const port = Number(process.env.PORT) || 3000
const swaggerDocument = YAML.parse(fs.readFileSync(path.join(__dirname, "docs/swagger.yaml"), "utf8"))

app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json())
app.use((req, res, next) => {
    req.body ??= {}
    next()
})

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument))
app.use("/api/auth", require("./routes/auth"))
app.use("/api/providers", require("./routes/provider"))
app.use("/api/offerings", require("./routes/offering"))
app.use("/api/offerings", require("./routes/comment"))
app.use("/api/offerings", require("./routes/offering-time-slot"))
app.use("/api/offerings", require("./routes/physical-visit"))
app.use("/api/time-slots", require("./routes/time-slot"))
app.use("/api/reservations", require("./routes/reservation"))
app.use("/api/locations", require("./routes/location"))
app.use("/api/needs", require("./routes/need"))
app.use("/api/users", require("./routes/user"))

app.use(notFound)
app.use(errorHandler)

app.listen(port, () => console.log(`API sur http://localhost:${port} (Swagger : /api-docs)`))
