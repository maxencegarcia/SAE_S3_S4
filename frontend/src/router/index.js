import { createRouter, createWebHistory } from 'vue-router'

import { userRoles } from '../constants/data-constants.js'
import UserService from '../services/user.service.js'
import {isErrorResponse} from "../utils/response.js";
import providerRoutes from "./provider.js";
import publicRoutes from "./public.js";
import organizerRoutes from "./organizer.js";


const router = createRouter({
    history: createWebHistory(),
    routes: [
        ...publicRoutes,
        ...providerRoutes,
        ...organizerRoutes
    ]
})

function isInside(path, space) {
    return path === space || path.startsWith(space + '/')
}

router.beforeEach(async (to) => {
    // getCurrentUser renvoie un okResponse/errorResponse (session coupée si le compte a été banni entre-temps)
    const response = await UserService.getCurrentUser()
    const user = isErrorResponse(response) ? null : response.data

    if (isInside(to.path, '/prestataire') && user?.role !== userRoles.PROVIDER) {
        return '/login'
    }

    if (isInside(to.path, '/organisateur') && user?.role !== userRoles.ORGANIZER) {
        return '/login'
    }

    if (isInside(to.path, '/account') && !user) {
        return '/login'
    }
})

export default router

