
import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import ProviderView from '../views/provider/ProviderView.vue'
import Defaultlayout from '../layouts/Defaultlayout.vue'
import ActivitiesView from '../views/ProvidersView.vue'
import AddActivity from '../views/provider/ParticipationPropositionView.vue'
import OrganizerView from '../views/organizer/OrganizerView.vue'
import Organizerlayout from '../layouts/OrganizerLayout.vue'
import OrganizerActivitiesView from '../views/organizer/OrganizerActivitiesView.vue'
import OrganizerPendingPrestation from "../views/organizer/OrganizerParticipationRequestsVew.vue";

import RegisterView from "../views/RegisterView.vue";
import ProviderLayout from "../layouts/ProviderLayout.vue";
import ActivityDetailsView from "../views/ActivityDetailsView.vue";
import OrganizerActivityRequestDetails from "../views/organizer/OrganizerParticipationRequestDetails.vue";
import OrganizerActivityReject from "../views/organizer/OrganizerParticipationRequestReject.vue";
import {userRoles} from "../constants/data-constants.js";


const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            component: Defaultlayout,
            children: [
                { path: '', component: HomeView}
            ]
        },
        {
            path: '/prestations',
            component: Defaultlayout,
            children: [
                { path: '', component: ActivitiesView}
            ]
        },
        {
            path: '/login',
            component: Defaultlayout,
            children: [
                { path: '', component: LoginView}
            ]
        },
        {
            path: '/register',
            component: Defaultlayout,
            children: [
                { path: '', component: RegisterView}
            ]
        },
        {
            path: '/organisateur',
            component: Organizerlayout,
            children: [
                { path: '', component: OrganizerView}
            ]
        },
        {
            path : '/organisateur/prestations',
            component: Organizerlayout,
            children : [
                {path : '', component : OrganizerActivitiesView}
            ]
        },
        {
            path : '/organisateur/demandes-prestation/details/:id',
            component: Organizerlayout,
            children : [
                {path : '', component : OrganizerActivityRequestDetails}
            ]
        },
        {
            path : '/demande-prestation',
            component: Organizerlayout,
            children : [
                {path : '', component : AddActivity}
            ]
        },
        {
            path: '/prestataire',
            component: Organizerlayout,
            children: [
                { path: '', component: ProviderView}
            ]
        },
        {
            path : '/prestations/:id',
            component : Defaultlayout,
            children: [
                {path :'', name: 'prestations', component: ActivityDetailsView }
            ]
        },
        {
            path : '/organisateur/demandes-prestation',
            component : Organizerlayout,
            children: [
                {path :'',  component: OrganizerPendingPrestation }
            ]
        },
        {
            path : '/organisateur/demandes-prestation/refuser/:id',
            component : Organizerlayout,
            children: [
                {path :'',  component: OrganizerActivityReject }
            ]
        }

    ]
})

router.beforeEach((to) => {
    const user = JSON.parse(localStorage.getItem('user') || 'null')

    if (to.path.startsWith('/prestataire') && user?.role !== userRoles.PROVIDER) {
        return '/login'
    }

    if (to.path.startsWith('/organisateur') && user?.role !== userRoles.ORGANIZER) {
        return '/login'
    }
})

export default router
