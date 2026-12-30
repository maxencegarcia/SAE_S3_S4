import { defineStore } from 'pinia'
import { ref } from 'vue'
import {compareStringValue} from "../utils/string.utils.js";
import offeringService from "../services/offering.service.js";

export const useOfferingStore = defineStore('offerings', () => {

    // 1. Les données : une ref par donnée, initialisée vide
    const offerings = ref([])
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
        offerings.value=[];
        errors.value=null;
    }

    async function loadOfferings() {
        let response = await offeringService.getOfferings();
        if (!treat(response)) {
            return false;
        }
        offerings.value = response.data;
        return true;
    }
    async function modifyOfferingNeeds(id, listeIdsNeeds) {
        const response = await offeringService.modifyOffering(id, listeIdsNeeds)
        if (!treat(response)) {
            return false
        }

        const index = offerings.value.findIndex(a => a.id === id)
        if (index !== -1) {
            offerings.value[index] = response.data
        }

        return true
    }

    // exprort
    return { offerings,  loadOfferings, errors, reset, modifyOfferingNeeds}
})

