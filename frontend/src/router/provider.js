import ProviderView from "../views/provider/ProviderView.vue";
import RoleBasedLayout from "../layouts/RoleBasedLayout.vue";
import ProviderOfferingNeedView from "../views/provider/ProviderOfferingNeedView.vue";

export default [
    {
        path: '/prestataire',
        component: RoleBasedLayout,
        children: [
            {path : '', component : ProviderView},
            { path: 'prestation/:id', component: ProviderOfferingNeedView }
        ]
    }
]