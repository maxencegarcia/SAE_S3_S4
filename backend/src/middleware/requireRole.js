const HttpError = require("../utils/http-error")

// a placer apres requireSession
function requireRole(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user.role))
            throw new HttpError(403, "ACCES_REFUSE", "Acces refuse")
        next()
    }
}

module.exports = requireRole
