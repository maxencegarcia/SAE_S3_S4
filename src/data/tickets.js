// tickets that can be bought (later: loaded from the database)
export const billets = [
    { id: 1, nom: 'Billet standard', prix: 15, description: "Accès à toutes les prestations de l'événement." },
    { id: 2, nom: 'Billet VIP', prix: 40, description: "Accès prioritaire aux prestations et espace réservé." }
]

// cart: list of { idBillet, quantite }
export const panier = []
// finished purchases
export const commandes = []
// mails "sent" to buyers (the real sending will be done by the api)
export const mailsEnvoyes = []

