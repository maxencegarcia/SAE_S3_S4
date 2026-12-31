// tickets that can be bought (later: loaded from the database)
export const billets = [
    { id: 1, nom: 'Billet standard', nomEn: 'Standard ticket', prix: 15, description: "Accès à toutes les prestations de l'événement.", descriptionEn: 'Access to all the activities of the event.' },
    { id: 2, nom: 'Billet VIP', nomEn: 'VIP ticket', prix: 40, description: "Accès prioritaire aux prestations et espace réservé.", descriptionEn: 'Priority access to the activities and a reserved area.' }
]

// cart: list of { idBillet, quantite }
export const panier = []
// finished purchases
export const commandes = []
// mails "sent" to buyers (the real sending will be done by the api)
export const mailsEnvoyes = []

