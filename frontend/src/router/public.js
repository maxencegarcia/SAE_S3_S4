import RoleBasedLayout from "../layouts/RoleBasedLayout.vue";
import PublicHomeView from "../views/public/PublicHomeView.vue";
import PublicProvidersView from "../views/public/PublicProvidersView.vue";
import PublicProviderView from "../views/public/PublicProviderView.vue";
import PublicOfferingView from "../views/public/PublicOfferingView.vue";
import PublicParticipationRequestView from "../views/public/PublicParticipationRequestView.vue";
import TicketingView from "../views/ticketing/TicketingView.vue";
import CartView from "../views/ticketing/CartView.vue";
import LoginView from "../views/auth/LoginView.vue";
import RegisterView from "../views/auth/RegisterView.vue";
import AccountUser from "../views/auth/AccountUser.vue";
import ProviderEditPhysicalVisitView from "../views/public/PublicEditPhysicalVisitView.vue";

export default [
    {
        path: '/',
        component: RoleBasedLayout,
        children: [
            { path: '', component: PublicHomeView },

            { path: 'prestataires', component: PublicProvidersView },
            { path: 'prestataires/:id', component: PublicProviderView },
            { path: 'services/:offeringId', name: 'offering', component: PublicOfferingView, props: route => ({ offeringId: Number(route.params.offeringId) }) },
            { path : 'services/:offeringId/visites-physiques/:physicalVisitId/modifier', component: ProviderEditPhysicalVisitView},
            { path: 'demande-participation', component: PublicParticipationRequestView },

            { path: 'billetterie', component: TicketingView },
            { path: 'panier', component: CartView },

            { path: 'login', component: LoginView },
            { path: 'register', component: RegisterView },
            { path: 'account', component: AccountUser }
        ]
    }
]