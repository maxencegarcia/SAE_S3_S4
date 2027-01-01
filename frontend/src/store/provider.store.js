import { defineStore } from 'pinia'
import { ref } from 'vue'
import pro from "../services/offering.service.js";
import {compareStringValue} from "../utils/string.utils.js";
import ProviderService from "../services/provider.service.js";
export const useProviderStore = defineStore('provider', () => {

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

    async function modifyProviderNeeds(userId, needIds) {
        const response = await ProviderService.modifyProviderNeeds(userId, needIds);
        if (!treat(response)) {
            return false;
        }
        const index = providers.value.findIndex(p => p.userId === userId);
        if (index !== -1) {
            providers.value[index] = response.data;
        }
        return true;
    }

    // exprort
    return { providers,  errors, loadProviders, modifyProviderNeeds, reset}
})