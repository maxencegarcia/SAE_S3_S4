import LocalSource from "./Localsource/Localsource.need.service.js"


async function getNeedsFromLocalSource() {
    return LocalSource.getNeeds();
}

async function getNeeds() {
    return getNeedsFromLocalSource();
}

export default { getNeeds };

