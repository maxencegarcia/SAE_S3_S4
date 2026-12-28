import { defineStore } from 'pinia'
import { ref } from 'vue'
import activitiesService from "../services/offering.service.js";
import {compareStringValue} from "../utils/string.utils.js";
import offeringService from "../services/offering.service.js";

export const useActivityStore = defineStore('activities', () => {

    // 1. Les données : une ref par donnée, initialisée vide
    const activities = ref([])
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
        activities.value=[];
        errors.value=null;
    }

    async function loadActivities() {
        let response = await activitiesService.getOfferings();
        if (!treat(response)) {
            return false;
        }
        activities.value = response.data;
        return true;
    }
    async function modifyOfferingServices(id, listeIdsServices) {
        const response = await offeringService.modifyOffering(id, listeIdsServices)
        if (!treat(response)) {
            return false
        }

        const index = activities.value.findIndex(a => a.id === id)
        if (index !== -1) {
            activities.value[index] = response.data
        }

        return true
    }

    // exprort
    return { activities,  loadActivities, errors, reset, modifyOfferingServices}
})
