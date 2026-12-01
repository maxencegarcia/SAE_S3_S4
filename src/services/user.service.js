import Localsource from "./Localsource.user.service.js";

function getUserFromLocalSource(login, password) {
    return Localsource.getUser(login, password)
}


function checkUserFromLocalSource(login, password, email, role, redirect = "1") {
    return Localsource.checkUser(login, password, email, role, redirect);
}

function RemoveUserPendingRequestFromLocalSource(id){
    return Localsource.removeUserpending(id);
}
function RemoveUserAccountFromLocalSource(id){
    return Localsource.removeUserAccount(id);
}
function ModifyAccountFromLocalSource(id, login , password, email){
    return Localsource.ModifyAccount(id, login, password, email);
}

export default {
    getUserFromLocalSource, checkUserFromLocalSource, RemoveUserPendingRequestFromLocalSource, RemoveUserAccountFromLocalSource, ModifyAccountFromLocalSource
}