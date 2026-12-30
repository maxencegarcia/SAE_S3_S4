import {participationRequestStatus} from "../constants/data-constants.js";

export const participationRequests = [
    {
        id: 101, login: 'test', providerName: 'test', email: 'test@gmail.com',
        description: 'Un test', status: participationRequestStatus.PENDING,
        message: null, decidedAt: null
    },
    {
        id: 102, login: 'test2', providerName: 'test2', email: 'test2@gmail.com',
        description: 'Un deuxieme test', status: participationRequestStatus.PENDING,
        message: null, decidedAt: null
    },
    {
        id: 103, login: 'foodtruck', providerName: 'Burger Quest', email: 'burger@quest.fr',
        description: 'Food truck burgers et frites, sur le parking.', status: participationRequestStatus.REJECTED,
        message: 'La restauration est déjà assurée par le Pixel Bar.', decidedAt: '2026-12-05T10:30:00'
    }
]



