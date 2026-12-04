// login

export const userRoles = Object.freeze({
    ORGANIZER : "organizer",
    PROVIDER : "provider",
    USER : "user"
});

export const userStatus = Object.freeze({
    REGISTERED : "registered",
    PENDING : "pending",
});

export const users = [
    {login: 'orga', password: 'mdp', id: 0, role: userRoles.ORGANIZER, email: 'organisateur@mail.com', status: userStatus.REGISTERED},
    {login: 'orgaadmin', password: 'admin123', id: 2, role: userRoles.ORGANIZER , email: 'orgaadmin@mail.com', status: userStatus.REGISTERED},
    {login: 'presta', password: 'mdp', id: 1, role: userRoles.PROVIDER, email: 'presta@mail.com', status: userStatus.REGISTERED},
    {login: 'webdev', password: 'webdev123', id: 3, role: userRoles.PROVIDER , email: 'webdev@mail.com', status: userStatus.REGISTERED}
]

export const participations = [
    { id: 1, providerId: 1, locationId: 2, start: null, end: null },
    { id: 2, providerId: 3, locationId: 1, start: '2026-12-12T14:00', end: '2026-12-12T15:00' }
]