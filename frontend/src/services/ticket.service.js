import Localsource from "./Localsource/Localsource.ticket.service.js";

// same idea as user.service.js: the views only call this file,
// so switching to the api later only changes this file

function getBilletsFromLocalSource() {
    return Localsource.getBillets()
}
function addToCartFromLocalSource(idBillet) {
    return Localsource.addToCart(idBillet)
}
function removeOneFromCartFromLocalSource(idBillet) {
    return Localsource.removeOneFromCart(idBillet)
}
function clearCartFromLocalSource() {
    return Localsource.clearCart()
}
function getCartLinesFromLocalSource() {
    return Localsource.getCartLines()
}
function getCartCountFromLocalSource() {
    return Localsource.getCartCount()
}
function getCartTotalFromLocalSource() {
    return Localsource.getCartTotal()
}
function getBuyerEmailFromLocalSource() {
    return Localsource.getBuyerEmail()
}
function checkoutFromLocalSource(data) {
    return Localsource.checkout(data)
}

export default {
    getBilletsFromLocalSource, addToCartFromLocalSource, removeOneFromCartFromLocalSource, clearCartFromLocalSource,
    getCartLinesFromLocalSource, getCartCountFromLocalSource, getCartTotalFromLocalSource,
    getBuyerEmailFromLocalSource, checkoutFromLocalSource
}

