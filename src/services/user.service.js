import Localsource from "./Localsource/Localsource.user.service.js";
import * as LocalSource from "./Localsource/Localsource.participation-requests.service.js";

async function loginFromLocalSource(login, password) {
    return Localsource.login(login, password)
}

async function login(login, password) {
    let response = null
    try {
        response = await loginFromLocalSource(login, password);
    } catch (err) {
        console.log(err)
        response = { error: 1, status: 500, data: "Erreur lors de la vérification du mot de passe et du login" }
    }
    return response
}

async function getUserFromLocalSource(id) {
    return Localsource.getUser();
}



export default {
    getUserFromLocalSource,  login
}