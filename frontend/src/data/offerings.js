import {offeringType} from "../constants/data-constants.js";

export const locations =  [
    { id: 1, name: 'Scène principale' },
    { id: 2, name: 'Stand A' },
    { id: 3, name: 'Stand B' },
    { id: 4, name: 'Zone détente' }
]

export const offerings = [
    {id: 1, name: 'Test de jeu en Duo', type: offeringType.TIMESLOT, image: 'Testjeuduo.jpeg', description: 'Un test de jeu en duo pour voir si on est capables de coopérer… ou si on va surtout se gêner mutuellement', userId: 3, needIds: [1], isPublic: true, isActive: true},
    {id: 2, name: 'Battle d\'aura', type: offeringType.TIMESLOT, image: 'BattleAura.png', description: 'Affrontez-vous dans une battle d’aura où le style, le charisme et la présence feront toute la différence. Qui dominera la scène et repartira avec le plus d’aura ?', userId: 7, needIds: [2], isPublic: true, isActive: true},
    {id: 3, name: 'Game award', type: offeringType.TIMESLOT, image: 'GA.jpg', description: 'Présentez et défendez vos jeux préférés lors d’une cérémonie inspirée des Game Awards. Découvrez les nominations, débattez des meilleurs jeux et élisez les grands gagnants !', userId: 7, needIds: [3], isPublic: true, isActive: true},
    {id: 4, name: 'Comptage du stand', type: offeringType.PHYSICAL_VISITS_COUNT, image: null, description: null, userId: 3, needIds: [], isPublic: false, isActive: true},
    {id: 5, name: "Livre d'or", type: offeringType.COMMENTS, image: null, description: "Laissez-nous un mot et une note !", userId: 3, needIds: [], isPublic: true, isActive: true}
]

