import { createRouter, createWebHistory } from 'vue-router'

import DefaultLayout from '../layouts/Defaultlayout.vue'
import OrganizerLayout from '../layouts/OrganizerLayout.vue'
import RoleLayout from '../layouts/RoleLayout.vue'

import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import ProvidersView from '../views/ProvidersView.vue'
import ActivityDetailsView from '../views/ActivityDetailsView.vue'
import AccountUser from '../views/AccountUser.vue'
import TicketingView from '../views/TicketingView.vue'
import CartView from '../views/CartView.vue'
import OrgaUserView from '../views/OrgaUserView.vue'

import ProviderView from '../views/provider/ProviderView.vue'
import ParticipationPropositionView from '../views/provider/ParticipationPropositionView.vue'
import EachProviderView from "../views/EachProviderView.vue";
import ProviderOfferingServicesView from "../views/provider/ProviderOfferingServicesView.vue";
import PhysicalVisitsView from '../views/PhysicalVisitsView.vue'

import OrganizerView from '../views/organizer/OrganizerView.vue'
import OrganizerActivitiesView from '../views/organizer/OrganizerActivitiesView.vue'
import OrganizerParticipationRequestsView from '../views/organizer/OrganizerParticipationRequestsVew.vue'
import OrganizerParticipationRequestDetails from '../views/organizer/OrganizerParticipationRequestDetails.vue'
import OrganizerParticipationRequestReject from '../views/organizer/OrganizerParticipationRequestReject.vue'

import { userRoles } from '../constants/data-constants.js'
import UserService from '../services/user.service.js'
import {isErrorResponse} from "../utils/response.js";
import RoleBasedLayout from "../layouts/RoleBasedLayout.vue";


const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            component: RoleLayout,
            children: [
                { path: '', component: HomeView }
            ]
        },
        {
            path: '/prestations',
            component: RoleLayout,
            children: [
                { path: '', component: ProvidersView }
            ]
        },
        {
            path: '/billetterie',
            component: RoleLayout,
            children: [
                { path: '', component: TicketingView }
            ]
        },
        {
            path: '/panier',
            component: RoleLayout,
            children: [
                { path: '', component: CartView }
            ]
        },
        {
            path: '/account/:id',
            component: RoleLayout,
            children: [
                { path: '', component: AccountUser }
            ]
        },
        {
            path: '/login',
            component: DefaultLayout,
            children: [
                { path: '', component: LoginView }
            ]
        },
        {
            path: '/register',
            component: DefaultLayout,
            children: [
                { path: '', component: RegisterView }
            ]
        },
        {
            path: '/organisateur',
            component: OrganizerLayout,
            children: [
                { path: '', component: OrganizerView }
            ]
        },
        {
            path: '/organisateur/utilisateurs',
            component: OrganizerLayout,
            children: [
                { path: '', component: OrgaUserView }
            ]
        },
        {
            path: '/organisateur/prestations',
            component: OrganizerLayout,
            children: [
                { path: '', component: OrganizerActivitiesView }
            ]
        },
        {
            path: '/organisateur/demandes-prestation/details/:id',
            component: OrganizerLayout,
            children: [
                { path: '', component: OrganizerParticipationRequestDetails }
            ]
        },
        {
            path: '/demande-prestation',
            component: OrganizerLayout,
            children: [
                { path: '', component: ParticipationPropositionView }
            ]
        },
        {
            path: '/prestataire',
            component: OrganizerLayout,
            children: [
                { path: '', component: ProviderView }
            ]
        },
        {
            path: '/prestataire/prestation/:id',
            component: OrganizerLayout,
            children: [
                { path: '', component: ProviderOfferingServicesView },
            ]
        },
        {
            path: '/prestations/prestataire/:id',
            component: DefaultLayout,
            children: [
                { path: '', component: EachProviderView }
            ]
        },
        {
            path: '/prestations/:id',
            component: DefaultLayout,
            children: [
                { path: '', name: 'prestations', component: ActivityDetailsView }
            ]
        },
        {
            path: '/prestataires/:providerId/comptage',
                component: RoleBasedLayout,
            children: [
            { path: '', name: 'physical-visits', component: PhysicalVisitsView, props: route => ({ providerId : Number(route.params.providerId) })}
        ]
        },
        {
            path: '/organisateur/demandes-prestation',
            component: OrganizerLayout,
            children: [
                { path: '', component: OrganizerParticipationRequestsView }
            ]
        },
        {
            path: '/organisateur/demandes-prestation/refuser/:id',
            component: OrganizerLayout,
            children: [
                { path: '', component: OrganizerParticipationRequestReject }
            ]
        }
    ]
})

router.beforeEach(async (to) => {
    // getCurrentUser coupe la session si le compte a été banni entre-temps
    // (il renvoie la session brute ou null, pas un okResponse)
    const response = await UserService.getCurrentUser()
    const user = isErrorResponse(response) ? null : response.data

    if (to.path.startsWith('/prestataire') && user?.role !== userRoles.PROVIDER) {
        return '/login'
    }

    if (to.path.startsWith('/organisateur') && user?.role !== userRoles.ORGANIZER) {
        return '/login'
    }

    if (to.path.startsWith('/account') && !user) {
        return '/login'
    }
})

export default router