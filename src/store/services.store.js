import { defineStore } from 'pinia'
import { ref } from 'vue'

import servicesService from "../services/services.service.js";
export const useServiceStore = defineStore('service', () => {

    // 1. data
    const services = ref([])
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
        services.value=[];
        errors.value=null;
    }

    async function loadServices() {
        let response = await servicesService.getServices();
        if (!treat(response)) {
            return false;
        }

        services.value = response.data;
        return true;
    }

    // exprort
    return { services,  errors, loadServices,  reset}
})
