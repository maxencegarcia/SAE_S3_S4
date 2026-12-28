import LocalSource from "./Localsource/Localsource.services.service.js"


async function getServicesFromLocalSource() {
    return LocalSource.getServices();
}

async function getServices() {
    return getServicesFromLocalSource();
}

export default { getServices };