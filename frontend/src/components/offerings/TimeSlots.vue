<script setup>
import {computed, ref, watch} from "vue"
import TimeSlotService from "../../services/time-slot.service.js";
import UserService from "../../services/user.service.js";
import {isErrorResponse} from "../../utils/response.js";
import {offeringType, userRoles} from "../../constants/data-constants.js";
import {formatDateTime} from "../../utils/date.js";
import {useI18n} from "vue-i18n";
import {localized} from "../../i18n/index.js";

const props = defineProps({
  offering: {
    type: Object,
    required: true,
    validator: o => Number.isInteger(o?.id) && o.type === offeringType.TIMESLOT
  }
});

const { t } = useI18n();
const user = ref(null);
const timeSlots = ref([]);
const loadError = ref(null);
const actionError = ref(null);
const createError = ref(null);

const reservationIds = ref({});    // id du créneau -> id de ma réservation
const attendees = ref({});         // id du créneau -> inscrits, pour le prestataire et l'organisateur

const startAt = ref("");
const endAt = ref("");
const capacity = ref(1);

const selectedSlotId = ref(null);  // créneau dont le formulaire de réservation est ouvert
const name = ref("");
const email = ref("");
const nbSeats = ref(1);
const maxSeats = ref("");
const reserveError = ref(null);
const info = ref(null);

const canManage = computed(() => user.value?.role === userRoles.ORGANIZER
    || (user.value?.role === userRoles.PROVIDER && user.value.id === props.offering.userId));

// Tout le monde peut réserver, avec ou sans compte, sauf ceux qui gèrent le créneau
const canReserve = computed(() => !canManage.value);

const backLink = computed(() => canManage.value && user.value.role === userRoles.PROVIDER
    ? '/prestataire' : `/prestataires/${props.offering.userId}`);

async function loadTimeSlots() {
  const response = await TimeSlotService.getTimeSlots(props.offering.id);
  if (isErrorResponse(response)) {
    loadError.value = response.data;
    timeSlots.value = [];
    return;
  }
  timeSlots.value = response.data;
  loadError.value = null;

  if (user.value && canReserve.value) {
    const mine = await TimeSlotService.getUserReservations();
    reservationIds.value = isErrorResponse(mine) ? {} : Object.fromEntries(mine.data.map(r => [r.timeSlotId, r.id]));
  }

  if (canManage.value) {
    const lists = await Promise.all(timeSlots.value.map(s => TimeSlotService.getTimeSlotReservations(s.id)));
    attendees.value = Object.fromEntries(
        timeSlots.value.map((s, i) => [s.id, isErrorResponse(lists[i]) ? [] : lists[i].data]));
  }
}

watch(() => props.offering.id, async function () {
  const response = await UserService.getCurrentUser();
  user.value = isErrorResponse(response) ? null : response.data;
  await loadTimeSlots();
}, {immediate: true})

// Affiche l'erreur éventuelle puis recharge la liste
async function run(serviceCall) {
  const response = await serviceCall;
  info.value = null;
  actionError.value = isErrorResponse(response) ? response.data : null;
  await loadTimeSlots();
}

function openReservation(timeSlot) {
  selectedSlotId.value = timeSlot.id;
  nbSeats.value = 1;
  reserveError.value = null;
  actionError.value = null;
  info.value = null;
}

async function reserve(timeSlot) {
  const response = await TimeSlotService.createReservation(timeSlot.id,
      {name: name.value, email: email.value, nbSeats: nbSeats.value});
  if (isErrorResponse(response)) {
    reserveError.value = response.data;
    return;
  }
  selectedSlotId.value = null;
  info.value = t('timeSlots.reserved', { name: response.data.name }, response.data.nbSeats);
  await loadTimeSlots();
}

function cancelReservation(id) {
  return run(TimeSlotService.deleteReservation(id));
}

function cancelAttendee(reservation) {
  if (window.confirm(t('timeSlots.confirmCancel', { name: reservation.name })))
    return cancelReservation(reservation.id);
}

function removeTimeSlot(timeSlot) {
  const count = attendees.value[timeSlot.id]?.length ?? 0;
  if (count > 0 && !window.confirm(t('timeSlots.confirmDelete', count)))
    return;
  return run(TimeSlotService.deleteTimeSlot(timeSlot.id));
}

async function addTimeSlot() {
  const response = await TimeSlotService.createTimeSlot(props.offering.id,
      {startAt: startAt.value, endAt: endAt.value, capacity: capacity.value, maxSeatsPerReservation: maxSeats.value });
  if (isErrorResponse(response)) {
    createError.value = response.data;
    return;
  }
  createError.value = null;
  startAt.value = "";
  endAt.value = "";
  capacity.value = 1;
  maxSeats.value = "";
  await loadTimeSlots();
}
</script>

<template>
  <div class="d-flex flex-column gap-3 w-100 align-self-start">
    <router-link :to="backLink" class="btn btn-info align-self-start">{{ $t('common.back') }}</router-link>
    <h2>{{ localized(offering, 'name') }}</h2>
    <p v-if="offering.description">{{ localized(offering, 'description') }}</p>

    <form v-if="canManage && !loadError" class="d-flex flex-wrap gap-3 align-items-end" @submit.prevent="addTimeSlot">
      <div>
        <label for="slot-start">{{ $t('timeSlots.start') }}</label>
        <input id="slot-start" v-model="startAt" type="datetime-local" class="form-control" required>
      </div>
      <div>
        <label for="slot-end">{{ $t('timeSlots.end') }}</label>
        <input id="slot-end" v-model="endAt" type="datetime-local" class="form-control" required>
      </div>
      <div>
        <label for="slot-capacity">{{ $t('timeSlots.capacity') }}</label>
        <input id="slot-capacity" v-model.number="capacity" type="number" min="1" step="1" class="form-control" required>
      </div>
      <div>
        <label for="slots-max-seats">{{ $t('timeSlots.maxPerReservation') }}</label>
        <input id="slots-max-seats" v-model.number="maxSeats" type="number" min="1" step="1"
               class="form-control" :placeholder="$t('timeSlots.noLimit')">
      </div>
      <button type="submit" class="btn btn-info">{{ $t('timeSlots.add') }}</button>
    </form>
    <p v-if="createError" class="text-danger mb-0">{{ createError }}</p>

    <p v-if="info" class="text-success mb-0">{{ info }}</p>
    <p v-if="actionError" class="text-danger mb-0">{{ actionError }}</p>
    <p v-if="loadError" class="text-danger">{{ loadError }}</p>
    <p v-else-if="!timeSlots.length" class="text-muted fst-italic">{{ $t('timeSlots.empty') }}</p>

    <table v-else class="table table-sm align-middle">
      <thead>
      <tr>
        <th>{{ $t('timeSlots.start') }}</th>
        <th>{{ $t('timeSlots.end') }}</th>
        <th>{{ $t('timeSlots.remaining') }}</th>
        <th v-if="canManage">{{ $t('timeSlots.attendees') }}</th>
        <th></th>
      </tr>
      </thead>
      <tbody>
      <template v-for="timeSlot in timeSlots" :key="timeSlot.id">
        <tr>
          <td>{{ formatDateTime(timeSlot.startAt) || $t('common.invalidDate') }}</td>
          <td>{{ formatDateTime(timeSlot.endAt) || $t('common.invalidDate') }}</td>
          <td>{{ timeSlot.remaining }} / {{ timeSlot.capacity }}
            <small v-if="timeSlot.maxSeatsPerReservation" class="text-muted d-block">
              {{ $t('timeSlots.maxInfo', { max: timeSlot.maxSeatsPerReservation }) }}
            </small>
          </td>
          <td v-if="canManage">
            <span v-if="!attendees[timeSlot.id]?.length">{{ $t('timeSlots.noAttendee') }}</span>
            <div v-for="reservation in attendees[timeSlot.id]" :key="reservation.id">
              {{ reservation.name }} ({{ reservation.email }}) · {{ $t('timeSlots.seats', reservation.nbSeats) }}
              <button type="button" class="btn btn-sm btn-link text-danger" @click="cancelAttendee(reservation)">{{ $t('common.cancel') }}</button>
            </div>
          </td>
          <td v-if="canReserve">
            <button v-if="reservationIds[timeSlot.id]" type="button" class="btn btn-sm btn-outline-danger"
                    @click="cancelReservation(reservationIds[timeSlot.id])">{{ $t('timeSlots.cancelMine') }}</button>
            <span v-else-if="timeSlot.remaining <= 0" class="text-muted">{{ $t('timeSlots.full') }}</span>
            <button v-else type="button" class="btn btn-sm btn-info" @click="openReservation(timeSlot)">{{ $t('timeSlots.reserve') }}</button>
          </td>
          <td v-else>
            <button type="button" class="btn btn-sm btn-outline-danger" @click="removeTimeSlot(timeSlot)">{{ $t('common.delete') }}</button>
          </td>
        </tr>
        <tr v-if="canReserve && selectedSlotId === timeSlot.id">
          <td colspan="4">
            <form class="d-flex flex-wrap gap-3 align-items-end" @submit.prevent="reserve(timeSlot)">
              <template v-if="!user">
                <div>
                  <label for="reservation-name">{{ $t('timeSlots.name') }}</label>
                  <input id="reservation-name" v-model="name" class="form-control" required maxlength="100" autocomplete="name">
                </div>
                <div>
                  <label for="reservation-email">{{ $t('timeSlots.email') }}</label>
                  <input id="reservation-email" v-model="email" type="email" class="form-control" required maxlength="255" autocomplete="email">
                </div>
              </template>
              <div>
                <label for="reservation-seats">{{ $t('timeSlots.nbSeats') }}</label>
                <input id="reservation-seats" v-model.number="nbSeats" type="number"
                       min="1" :max="Math.min(timeSlot.remaining, timeSlot.maxSeatsPerReservation ?? Infinity)"
                       step="1" class="form-control" required>
              </div>
              <button type="submit" class="btn btn-info">{{ $t('common.confirm') }}</button>
              <button type="button" class="btn btn-secondary" @click="selectedSlotId = null">{{ $t('common.close') }}</button>
            </form>
            <p v-if="reserveError" class="text-danger mb-0">{{ reserveError }}</p>
          </td>
        </tr>
      </template>
      </tbody>
    </table>
  </div>
</template>
