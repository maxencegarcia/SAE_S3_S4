import LocalSource from "./Localsource/LocalSource.provider.service.js"
import { t } from '../i18n/index.js'

async function getProvidersFromLocalSource() {
    return LocalSource.getProviders()
}

async function getProviders() {
    let response = null
    try {
        response = await getProvidersFromLocalSource()
    } catch (err) {
        response = { error: 1, status: 500, data: t('errors.providersFailed') }
    }
    return response
}

export default {
    getProviders
}

