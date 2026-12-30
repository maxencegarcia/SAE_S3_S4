import { createRouter, createWebHistory } from 'vue-router'

import DefaultLayout from '../layouts/Defaultlayout.vue'
import OrganizerLayout from '../layouts/OrganizerLayout.vue'
import RoleLayout from '../layouts/RoleLayout.vue'
import RoleBasedLayout from "../layouts/RoleBasedLayout.vue";
import ProviderLayout from "../layouts/ProviderLayout.vue";

import HomeView from '../views/public/HomeView.vue'
import LoginView from '../views/auth/LoginView.vue'
import RegisterView from '../views/auth/RegisterView.vue'
import ProvidersView from '../views/public/ProvidersView.vue'
import ActivityDetailsView from '../views/public/ActivityDetailsView.vue'
import AccountUser from '../views/auth/AccountUser.vue'
import TicketingView from '../views/ticketing/TicketingView.vue'
import CartView from '../views/ticketing/CartView.vue'
import OrgaUserView from '../views/organizer/OrgaUserView.vue'

import ProviderView from '../views/provider/ProviderView.vue'
import ParticipationPropositionView from '../views/provider/ParticipationPropositionView.vue'
import EachProviderView from "../views/public/ProviderPublicView.vue";
import ProviderOfferingNeedView from "../views/provider/ProviderOfferingNeedView.vue";
import OfferingView from "../views/public/OfferingView.vue";

import OrganizerView from '../views/organizer/OrganizerView.vue'
import OrganizerParticipationRequestsView from '../views/organizer/OrganizerParticipationRequestsView.vue'
import OrganizerParticipationRequestDetails from '../views/organizer/OrganizerParticipationRequestDetails.vue'
import OrganizerParticipationRequestReject from '../views/organizer/OrganizerParticipationRequestReject.vue'

import { userRoles } from '../constants/data-constants.js'
import UserService from '../services/user.service.js'
import {isErrorResponse} from "../utils/response.js";
import OrganizerEditEventView from "../views/organizer/OrganizerEditEventView.vue";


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
            path: '/organisateur/demandes-prestation/details/:id',
            component: OrganizerLayout,
            children: [
                { path: '', component: OrganizerParticipationRequestDetails }
            ]
        },
        {
            path: '/demande-prestation',
            component: RoleLayout,
            children: [
                { path: '', component: ParticipationPropositionView }
            ]
        },
        {
            path: '/prestataire',
            component: ProviderLayout,
            children: [
                { path: '', component: ProviderView }
            ]
        },
        {
            path: '/prestataire/prestation/:id',
            component: OrganizerLayout,
            children: [
                { path: '', component: ProviderOfferingNeedView },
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
            path: '/services/:offeringId',
            component: RoleBasedLayout,
            children: [
                { path: '', name: 'offering', component: OfferingView, props: route => ({ offeringId: Number(route.params.offeringId) }) }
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
        },
        {
            path : "/organisateur/evenement",
            component : OrganizerLayout,
            children : [
                {path : '', component: OrganizerEditEventView}
            ]
        }
    ]
})

router.beforeEach(async (to) => {
    // getCurrentUser renvoie un okResponse/errorResponse (session coupée si le compte a été banni entre-temps)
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

