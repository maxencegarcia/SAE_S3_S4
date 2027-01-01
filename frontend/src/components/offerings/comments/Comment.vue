<script setup>

const props = defineProps({displayData : {type : Object, required : true}} );
const emit = defineEmits(["delete"]);

</script>

<template>
  <article class="comment d-flex justify-content-between align-items-start gap-3">
    <div>
      <strong>{{ displayData.author }}</strong> · {{ displayData.rating }}/5
      <p class="mb-0">{{ displayData.message }}</p>
    </div>

    <button v-if="displayData.canManage" type="button" class="btn btn-sm btn-outline-danger"
            @click="emit('delete', displayData.id)">
      {{ $t('common.delete') }}
    </button>
  </article>
</template>

<style scoped>
.comment {
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 12px;
  overflow-wrap: anywhere;
}
</style>