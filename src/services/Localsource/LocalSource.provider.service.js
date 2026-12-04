import {providers as dataProviders} from "../../data/providers.js";
import {okResponse} from "../../utils/response.js";

const providers = [...dataProviders];

async function getProviders() {
    return okResponse([...providers]);
}

export default {
    getProviders
}
