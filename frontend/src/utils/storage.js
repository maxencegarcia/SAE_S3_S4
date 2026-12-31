export function loadFromLocalStorage(key, defaultValue) {
    try {
        const saved = localStorage.getItem(key)
        return saved ? JSON.parse(saved) : structuredClone(defaultValue)
    } catch {
        return structuredClone(defaultValue)
    }
}

export const storageKeys = Object.freeze({
    EVENT : 'event',
    USERS: 'users',
    BANNED_EMAILS: 'bannedEmails',
    PROVIDERS: 'providers',
    PARTICIPATIONS: 'participations',
    PARTICIPATION_REQUESTS: 'participationRequests',
    PARTICIPATION_REJECTIONS: 'participationRejections',
    OFFERINGS: 'offerings',
    LOCATIONS: 'locations',
    CART: 'panier',
    ORDERS: 'commandes',
    SENT_EMAILS: 'mailsEnvoyes',
    SESSION: 'user',
    NEEDS: 'need',
    PHYSICAL_VISITS: 'physicalVisits',
    COMMENTS : "comments",
    TIME_SLOTS: 'timeSlots',
    TIME_SLOT_RESERVATIONS: 'timeSlotReservations',
    LOCALE: 'locale'
});

export function saveToLocalStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value))
}

