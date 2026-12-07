import Localsource from "./Localsource/Localsource.user.service.js";

function getUserFromLocalSource(login, password) {
    return Localsource.getUser(login, password)
}

function getUsersFromLocalSource() {
    return Localsource.getUsers()
}

function checkUserFromLocalSource(login, password, email, role, redirect = "1") {
    return Localsource.checkUser(login, password, email, role, redirect);
}

function RemoveUserAccountFromLocalSource(id){
    return Localsource.removeUserAccount(id);
}

function ModifyAccountFromLocalSource(id, login , password, email){
    return Localsource.ModifyAccount(id, login, password, email);
}

export default {
    getUserFromLocalSource, getUsersFromLocalSource, checkUserFromLocalSource,
    RemoveUserAccountFromLocalSource, ModifyAccountFromLocalSource
}
