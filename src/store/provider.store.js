import { defineStore } from 'pinia'
import { ref } from 'vue'
import pro from "../services/offering.service.js";
import {compareStringValue} from "../utils/string.utils.js";
import ProviderService from "../services/provider.service.js";
export const useProviderStore = defineStore('activities', () => {

    // 1. data
    const providers = ref([])
    const errors = ref(null);

    // 2. functions
    function treat(response) {
        if (response.error) {
            errors.value = { status: response.status, data: response.data }
            return false
        }

        errors.value = null
        return true
    }

    function reset() {
        providers.value=[];
        errors.value=null;
    }

    async function loadProviders() {
        let response = await ProviderService.getProviders();
        if (!treat(response)) {
            return false;
        }

        providers.value = response.data;
        return true;
    }

    // exprort
    return { providers,  errors, loadProviders,  reset}
})
