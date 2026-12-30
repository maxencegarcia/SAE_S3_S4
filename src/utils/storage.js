export function load_from_local_storage(key, defaultValue) {
    try {
        const saved = localStorage.getItem(key)
        return saved ? JSON.parse(saved) : structuredClone(defaultValue)
    } catch {
        return structuredClone(defaultValue)
    }
}

export const storageKeys = Object.freeze({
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
    COMMENTS : "comments"
});

export function save_to_local_storage(key, value) {
    localStorage.setItem(key, JSON.stringify(value))
}

