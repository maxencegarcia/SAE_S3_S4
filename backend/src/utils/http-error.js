class HttpError extends Error {
    constructor(status, code, message) {
        super(message);        // le message, comme une Error normale
        this.status = status;  // le code HTTP : 404
        this.code = code;      // un nom d'erreur : 'LIVRE_INTROUVABLE'
    }
}
module.exports = HttpError;