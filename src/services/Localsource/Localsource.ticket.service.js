import { ref } from 'vue'
import {
    billets as dataBillets,
    panier as dataPanier,
    commandes as dataCommandes,
    mailsEnvoyes as dataMailsEnvoyes
} from '../../data/tickets.js'
import LocalsourceUserService from './Localsource.user.service.js'
import { okResponse, errorResponse } from '../../utils/response.js'
import { userRoles, userStatus } from '../../constants/data-constants.js'
import { load_from_local_storage, save_to_local_storage, storageKeys } from '../../utils/storage.js'

// the tickets for sale are never modified, a plain copy is enough
const billets = structuredClone(dataBillets)

// working copies: local storage if it exists, otherwise a copy of the base data
// the cart stays a ref so that the cart counter (CartButton) is reactive
const panier = ref(load_from_local_storage(storageKeys.CART, dataPanier))
const commandes = load_from_local_storage(storageKeys.ORDERS, dataCommandes)
const mailsEnvoyes = load_from_local_storage(storageKeys.SENT_EMAILS, dataMailsEnvoyes)

// to call after each modification
function saveCart() {
    save_to_local_storage(storageKeys.CART, panier.value)
}

function saveOrders() {
    save_to_local_storage(storageKeys.ORDERS, commandes)
}

function saveSentEmails() {
    save_to_local_storage(storageKeys.SENT_EMAILS, mailsEnvoyes)
}

function getUser() {
    return JSON.parse(localStorage.getItem('user') || 'null')
}

const NOM_EVENEMENT = 'Game Award Édition 2026'

//regular expression to verify that the string has the minimal
//structure of a valid email address
// the / / indicate delimit the expression
// the ^ guarantees that the check starts at the first char of the string
// [^\s@]+ vaidates first group of char before the @, checks any char except ^, \s or @ and repeats at least once with the +
// @ is jsut a litteral char
// [^\s@]+ vaidates second group of char after @
// \. an escaped point, because a . means whatever char in regex
// [^\s@]+ vaidates third group of char after the .
// $ char that signifies end of string
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function getBillets() {
    return okResponse(billets.map(b => ({ ...b })))
}

// ---------- cart ----------

function addToCart(idBillet) {
    if (!billets.find(b => b.id === idBillet)) return errorResponse(404, 'Billet introuvable')

    const ligne = panier.value.find(l => l.idBillet === idBillet)
    if (ligne) {
        ligne.quantite++
    } else {
        panier.value.push({ idBillet, quantite: 1 })
    }
    saveCart()
    return okResponse(panier.value)
}

// removes one unit of a ticket, and the whole line when no unit is left
function removeOneFromCart(idBillet) {
    const ligne = panier.value.find(l => l.idBillet === idBillet)
    if (!ligne) return errorResponse(404, 'Billet introuvable dans le panier')

    ligne.quantite--
    if (ligne.quantite <= 0) {
        panier.value = panier.value.filter(l => l.idBillet !== idBillet)
    }
    saveCart()
    return okResponse(panier.value)
}

function clearCart() {
    panier.value = []
    saveCart()
    return okResponse(panier.value)
}

// cart lines with the ticket infos (name, price) and the line total
function getCartLines() {
    return panier.value
        .filter(l => billets.some(b => b.id === l.idBillet)) // ignore unknown tickets
        .map(l => {
            const billet = billets.find(b => b.id === l.idBillet)
            return { ...billet, quantite: l.quantite, total: billet.prix * l.quantite }
        })
}

function getCartCount() {
    return panier.value.reduce((nombre, l) => nombre + l.quantite, 0)
}

function getCartTotal() {
    return getCartLines().reduce((somme, l) => somme + l.total, 0)
}

// ---------- checkout ----------

// email of the connected user, null if nobody (or not a simple user) is connected
function getBuyerEmail() {
    const user = getUser()
    if (user?.role !== userRoles.USER) return null

    // ids are not unique between roles, so the role is checked too
    const compte = LocalsourceUserService.getUserById(user.id)
    if (compte?.role !== userRoles.USER) return null
    if (compte.status === userStatus.BANNED) return null
    // old saved accounts may use the key "mail" instead of "email"
    return compte.email || compte.mail || null
}

// returns an error message, or null if the card looks valid
function checkCard({ numero, expiration, cvc }) {
    if (!/^\d{16}$/.test(numero.replace(/\s/g, ''))) return 'Numéro de carte invalide (16 chiffres)'
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiration)) return "Date d'expiration invalide (format MM/AA)"
    if (!/^\d{3}$/.test(cvc)) return 'Cryptogramme invalide (3 chiffres)'

    // a card is valid until the end of its expiration month
    const [mois, annee] = expiration.split('/').map(Number)
    if (new Date(2000 + annee, mois) < new Date()) return 'Carte expirée'
    return null
}

function generateCode() {
    return 'GA26-' + Math.random().toString(36).slice(2, 8).toUpperCase()
}

function buildMail(destinataire, tickets) {
    const liste = tickets.map(t => `- ${t.nom} : ${t.code}`).join('\n')
    return {
        to: destinataire,
        subject: `Vos billets - ${NOM_EVENEMENT}`,
        body: `Merci pour votre achat !\n\nVoici vos billets :\n${liste}\n\nPrésentez ces codes à l'entrée.`,
        sentAt: new Date().toISOString()
    }
}

// async because the real version will be a request to the api
async function checkout({ email, carte }) {
    if (panier.value.length === 0) return errorResponse(400, 'Votre panier est vide')

    // the account email wins over the typed one
    const destinataire = getBuyerEmail() || email
    if (!REGEX_EMAIL.test(destinataire || '')) return errorResponse(400, 'Adresse mail invalide')

    const erreurCarte = checkCard(carte)
    if (erreurCarte) return errorResponse(400, erreurCarte)

    // one ticket (with its own code) per unit bought
    const tickets = []
    for (const ligne of getCartLines()) {
        for (let i = 0; i < ligne.quantite; i++) {
            tickets.push({ nom: ligne.nom, code: generateCode() })
        }
    }

    const mail = buildMail(destinataire, tickets)
    const commande = { id: Date.now(), email: destinataire, tickets, total: getCartTotal(), date: mail.sentAt }

    // the card is only checked, never stored
    commandes.push(commande)
    mailsEnvoyes.push(mail)
    saveOrders()
    saveSentEmails()
    clearCart()

    return okResponse({ commande, mail })
}

export default {
    getBillets, addToCart, removeOneFromCart, clearCart, getCartLines, getCartCount, getCartTotal, getBuyerEmail, checkout
}

