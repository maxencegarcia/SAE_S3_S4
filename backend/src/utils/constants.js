const userRoles = Object.freeze({
    USER : "user",
    PROVIDER : "provider",
    ORGANIZER : "organizer"
})

const offeringTypes = Object.freeze({
    PHYSICAL_VISITS : "physicalVisitsCount",
    GUESTBOOK : "guestBook",
    TIME_SLOTS : "timeSlot"
})

module.exports = {userRoles, offeringTypes};