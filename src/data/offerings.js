export const services = [
    'Livre d\'or',
    'Réservation de place',
    'Planning de passage',
    'Vente de goodies'
]

export const offeringType = Object.freeze({
    TIMESLOT: "timeSlot",
    SALE: "sale",
    GUESTBOOK: "guestBook",
});

export const locations = [
    { id: 1, name: 'Scène principale' },
    { id: 2, name: 'Stand A' },
    { id: 3, name: 'Stand B' },
    { id: 4, name: 'Zone détente' }
]

export const offerings = [
    {id: 1, name: 'Test de jeu en Duo', type : offeringType.TIMESLOT, image: 'Testjeuduo.jpeg', description: 'Un test de jeu en duo pour voir si on est capables de coopérer… ou si on va surtout se gêner mutuellement'},
    {id: 2, name: 'Battle d\'aura', type : offeringType.TIMESLOT ,image: 'BattleAura.png', description: 'Affrontez-vous dans une battle d’aura où le style, le charisme et la présence feront toute la différence. Qui dominera la scène et repartira avec le plus d’aura ?'},
    {id: 3, name: 'Game award', type : offeringType.TIMESLOT,  image: 'GA.jpg', description: 'Présentez et défendez vos jeux préférés lors d’une cérémonie inspirée des Game Awards. Découvrez les nominations, débattez des meilleurs jeux et élisez les grands gagnants !'}
]