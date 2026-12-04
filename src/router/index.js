import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import PrestatView from '../views/PrestatView.vue'
import Defaultlayout from '../layouts/Defaultlayout.vue'
import Prestalayout from '../layouts/prestalayout.vue'
import EventView from '../views/EventView.vue'
import Addpresta from '../views/AddPrestaView.vue'
import OrgaView from '../views/OrgaView.vue'
import Orgalayout from '../layouts/Orgalayout.vue'
import OrgaPrestationView from "../views/OrgaPrestationView.vue";
import OrgaPendingPrestation from "../views/OrgaPendingPrestation.vue";
import Requestnewprestataire from "../views/Requestnewprestataire.vue";
import RegisterView from "../views/RegisterView.vue";
import RoleLayout from "../layouts/RoleLayout.vue";
import AccountUser from "../views/AccountUser.vue";
import OrgaUserView from "../views/OrgaUserView.vue";
import TicketingView from "../views/TicketingView.vue";
import CartView from "../views/CartView.vue";



const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            component: RoleLayout ,
            children: [
                { path: '', component: HomeView}
            ]
        },
        {
            path: '/event',
            component: RoleLayout,
            children: [
                { path: '', component: EventView}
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
            component: RoleLayout ,
            children: [
                { path: '', component: AccountUser }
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
            path: '/orga',
            component: Orgalayout,
            children: [
                { path: '', component: OrgaView}
            ]
        },
        {
            path: '/orga/user',
            component: Orgalayout,
            children: [
                { path: '', component: OrgaUserView}
            ]
        },
        {
          path : '/orga/prestations',
          component: Orgalayout,
            children : [
                {path : '', component : OrgaPrestationView}
            ]
        },
        {
            path : '/orga/pendingprestations',
            component: Orgalayout,
            children : [
                {path : '', component : OrgaPendingPrestation}
            ]
        },
        {
            path : '/orga/demandeprestataires',
            component: Orgalayout,
            children : [
                {path : '', component : Requestnewprestataire}
            ]
        },
        {
            path : '/addprestation',
            component: Defaultlayout,
            children : [
                {path : '', component : Addpresta}
            ]
        },
        {
            path: '/presta',
            component: Prestalayout,
            children: [
                { path: '', component: PrestatView}
            ]
        }

        // {
        //     path: '/login',
        //     component: LoginView
        // },
        // {
        //     path: '/presta',
        //     component: PrestatView
        // }
    ]
})

router.beforeEach((to) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  if (to.path.startsWith('/presta') && user?.role !== 'presta') {
    return '/login'
  }
  if (to.path.startsWith('/orga') && user?.role !== 'orga') {
    return '/login'
  }
})

export default router