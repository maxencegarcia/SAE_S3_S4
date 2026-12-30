const { randomUUID } = require("node:crypto")

const sessions = new Map()

function createSession(user) {
    const sessionId = randomUUID()
    sessions.set(sessionId, user)
    return sessionId
}

function getSessionUser(sessionId) {
    return sessions.get(sessionId) || null
}

function deleteSession(sessionId) {
    sessions.delete(sessionId)
}

function deleteUserSessions(userId) {
    for (const [sessionId, user] of sessions) {
        if (user.id === userId)
            sessions.delete(sessionId)
    }
}

module.exports = { createSession, getSessionUser, deleteSession, deleteUserSessions }
