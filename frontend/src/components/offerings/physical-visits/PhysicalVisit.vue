<script setup>
import {formatDateTime} from "../../../utils/date.js";

const props = defineProps({displayData : {type : Object, required : true}});
const emit = defineEmits(["delete"]);
</script>

<template>
  <tr>
    <td>{{ formatDateTime(displayData.visitedAt) || $t('common.invalidDate') }}</td>
    <td>{{ displayData.number }}</td>
    <td v-if="displayData.canManage" class="text-end">
      <router-link class="btn btn-sm btn-outline-secondary me-2"
                   :to="`/services/${displayData.offeringId}/visites-physiques/${displayData.id}/modifier`">
        {{ $t('common.edit') }}
      </router-link>
      <button type="button" class="btn btn-sm btn-outline-danger"
              @click="emit('delete', displayData.id)">
        {{ $t('common.delete') }}
      </button>
    </td>
  </tr>
</template>