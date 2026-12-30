import { mailsEnvoyes as dataMailsEnvoyes } from '../../data/tickets.js'
import { loadFromLocalStorage, saveToLocalStorage, storageKeys } from '../../utils/storage.js'

// single list of sent mails shared by all services
const mailsEnvoyes = loadFromLocalStorage(storageKeys.SENT_EMAILS, dataMailsEnvoyes)

// simulate sending by saving the mail in local storage
export function sendMail(to, subject, body) {
    const mail = { to, subject, body, sentAt: new Date().toISOString() }
    mailsEnvoyes.push(mail)
    saveToLocalStorage(storageKeys.SENT_EMAILS, mailsEnvoyes)
    return mail
}