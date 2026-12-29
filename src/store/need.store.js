import { defineStore } from 'pinia'
import { ref } from 'vue'

import needsService from "../services/need.service.js";
export const useNeedStore = defineStore('service', () => {

    // 1. data
    const needs = ref([])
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
        needs.value=[];
        errors.value=null;
    }

    async function loadServices() {
        let response = await needsService.getNeeds();
        if (!treat(response)) {
            return false;
        }

        needs.value = response.data;
        return true;
    }

    // exprort
    return { needs,  errors, loadServices,  reset}
})

