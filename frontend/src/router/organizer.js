import OrganizerView from "../views/organizer/OrganizerView.vue";

import RoleBasedLayout from "../layouts/RoleBasedLayout.vue";
import OrganizerUsersView from "../views/organizer/OrganizerUsersView.vue";
import OrganizerParticipationRequestsView from "../views/organizer/OrganizerParticipationRequestsView.vue";
import OrganizerParticipationRequestView from "../views/organizer/OrganizerParticipationRequestView.vue";
import OrganizerRejectParticipationRequestView from "../views/organizer/OrganizerRejectParticipationRequestView.vue";

export default [
    {
        path : '/organisateur',
        component : RoleBasedLayout,
        children : [
            { path : '', component : OrganizerView},

            {path : 'evenement', component: () => import("../views/organizer/OrganizerEditEventView.vue")},

            { path : 'utilisateurs', component: OrganizerUsersView},

            { path : 'demandes-participation', component: OrganizerParticipationRequestsView},
            { path : 'demandes-participation/:id', component: OrganizerParticipationRequestView},
            { path : 'demandes-participation/:id/refuser', component: OrganizerRejectParticipationRequestView},


        ]
    }
]

