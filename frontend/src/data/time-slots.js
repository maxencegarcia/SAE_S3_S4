export const timeSlots = [
    {id: 1, offeringId: 1, startAt: '2026-12-12T09:00:00.000Z', endAt: '2026-12-12T09:30:00.000Z', capacity: 8, maxSeatsPerReservation: 2},
    {id: 2, offeringId: 1, startAt: '2026-12-12T09:30:00.000Z', endAt: '2026-12-12T10:00:00.000Z', capacity: 8, maxSeatsPerReservation: 2},
    {id: 3, offeringId: 1, startAt: '2026-12-12T10:00:00.000Z', endAt: '2026-12-12T10:30:00.000Z', capacity: 8, maxSeatsPerReservation: 2},
    {id: 4, offeringId: 2, startAt: '2026-12-12T11:00:00.000Z', endAt: '2026-12-12T13:00:00.000Z', capacity: 16, maxSeatsPerReservation: null},
    {id: 5, offeringId: 3, startAt: '2026-12-12T15:00:00.000Z', endAt: '2026-12-12T17:00:00.000Z', capacity: 200, maxSeatsPerReservation: 6}
]

// userId vaut null si la réservation a été faite sans compte
export const timeSlotReservations = [
    {id: 1, timeSlotId: 1, userId: 9, name: 'user', email: 'user@mail.com', nbSeats: 1, createdAt: '2026-12-10T18:20:00.000Z'},
    {id: 2, timeSlotId: 1, userId: 10, name: 'lea', email: 'lea@mail.com', nbSeats: 1, createdAt: '2026-12-10T19:05:00.000Z'},
    {id: 3, timeSlotId: 4, userId: 10, name: 'lea', email: 'lea@mail.com', nbSeats: 2, createdAt: '2026-12-11T08:45:00.000Z'},
    {id: 4, timeSlotId: 4, userId: null, name: 'Karim Benali', email: 'karim@mail.com', nbSeats: 3, createdAt: '2026-12-11T09:30:00.000Z'}
]
