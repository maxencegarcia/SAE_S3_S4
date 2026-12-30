// meme format que frontend/src/utills/response.js
function okResponse(data, status = 200) {
    return { error: 0, status, data }
}

function errorResponse(status, message) {
    return { error: 1, status, data: message }
}

// envoie data dans le format commun
function sendOk(res, data, status = 200) {
    res.status(status).json(okResponse(data, status))
}

module.exports = { okResponse, errorResponse, sendOk }
