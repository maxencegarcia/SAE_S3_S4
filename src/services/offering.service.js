import LocalSource from "./Localsource/Localsource.offering.service.js"


async function getOfferingsFromLocalSource() {
    return LocalSource.getOfferings();
}

async function getOfferings() {
    return getOfferingsFromLocalSource();
}

async function getProviderOfferingsFromLocalSource() {
    return LocalSource.getProviderOfferings()
}

async function getProviderOfferings() {
    return getProviderOfferingsFromLocalSource()
}

async function getLocationsFromLocalSource() {
    return LocalSource.getLocations();
}

async function getLocations() {
    return getLocationsFromLocalSource();
}
async  function modifyOfferingFromLocalSource(id, listeIdsServices) {
    return LocalSource.modifyOferringServices(id, listeIdsServices);
}
async function modifyOffering(id, listeIdsServices) {
    return modifyOfferingFromLocalSource(id, listeIdsServices);
}


export default {
    getOfferings,
    getProviderOfferings,
    getLocations,
    modifyOffering
};