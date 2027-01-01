<script setup>

import {offeringType, userRoles} from "../../../constants/data-constants.js";
import {computed, ref, watch} from "vue";
import CommentsService from "../../../services/comments.service.js";
import {errorResponse, isErrorResponse} from "../../../utils/response.js";
import UserService from "../../../services/user.service.js";
import {useI18n} from "vue-i18n";
import {localized} from "../../../i18n/index.js";
import Comment from "./Comment.vue";

const props = defineProps({
  offering: {
    type: Object,
    required: true,
    validator: o => Number.isInteger(o?.id) && o.type === offeringType.COMMENTS
  }
});

const backLinks = {
  [userRoles.PROVIDER]: '/prestataire',
  [userRoles.ORGANIZER]: '/organisateur',
}

const backLink = computed(() => backLinks[userRole.value] ?? `/prestataires/${props.offering.userId}`);

const { t } = useI18n();
const userRole = ref(null);
const comments = ref([]);
const loadError = ref(null);
const apiError = ref(null);

const info = ref(null);

const canManage = ref(false);

const rating = ref(1);
const message = ref("");
const author = ref("");

async function loadComments() {
  const response = await CommentsService.getComments(props.offering.id);
  if (isErrorResponse(response)) {
    loadError.value = response.data;
    comments.value=[];
    return;
  }

  comments.value = response.data;
}

watch( () => (props.offering), async function() {
  await loadComments();

  const userResponse = await UserService.getCurrentUser();
  if (isErrorResponse(userResponse)) {
    canManage.value = false;
    userRole.value = null;
    return;
  }

  const user = userResponse.data;
  canManage.value = (user.id === props.offering.userId && user.role === userRoles.PROVIDER || user.role === userRoles.ORGANIZER);
  userRole.value = user.role;

}, {immediate : true})


async function createComment() {
  apiError.value = null;

  const createResponse = await CommentsService.createComment(props.offering.id, author.value, message.value, rating.value);
  if (isErrorResponse(createResponse)) {
    apiError.value = createResponse.data;
    return;
  }

  info.value = t('comments.created');
  rating.value=1;
  message.value="";
  author.value="";

  await loadComments();
}

async function deleteComment(commentId) {
  apiError.value =false;

  const deleteResponse = await CommentsService.deleteComment(props.offering.id, commentId);
  if (isErrorResponse(deleteResponse)) {
    apiError.value = deleteResponse.data;
    return;
  }

  await loadComments();
}

</script>

<template>
  <div class="d-flex flex-column gap-3 w-100">
    <router-link :to="backLink" class="btn btn-warning align-self-start">{{ $t('common.back') }}</router-link>
    <h2>{{ localized(offering, 'name') }}</h2>
    <p v-if="offering.description">{{ localized(offering, 'description') }}</p>

    <form v-if="!canManage" class="comment-form d-flex flex-column gap-2" @submit.prevent="createComment">
      <label for="comment-author">{{ $t('comments.name') }}</label>
      <input id="comment-author" v-model="author" class="form-control" required maxlength="50">

      <label for="comment-message">{{ $t('comments.message') }}</label>
      <textarea id="comment-message" v-model="message" class="form-control" rows="3" required maxlength="500"></textarea>

      <label for="comment-rating">{{ $t('comments.rating') }}</label>
      <select id="comment-rating" v-model="rating" class="form-select" required>
        <option v-for="n in 5" :key="n" :value="n">{{ n }}/5</option>
      </select>

      <button type="submit" class="btn btn-info align-self-start">{{ $t('comments.publish') }}</button>
      <p v-if="info && !apiError" class="text-success">{{ info }}</p>
    </form>

    <p v-if="apiError" class="text-danger">{{ apiError }}</p>

    <p v-if="loadError" class="text-danger">{{ loadError }}</p>
    <p v-else-if="comments.length === 0" class="text-muted fst-italic">{{ $t('comments.empty') }}</p>
    <template v-else>
      <Comment v-for="comment in comments" :key="comment.id"
               :display-data="{ ...comment, canManage }"
               @delete="deleteComment" />
    </template>
  </div>
</template>

<style scoped>
.comment-form {
  max-width: 500px;
}

.comment {
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 12px;
  overflow-wrap: anywhere;
}
</style>