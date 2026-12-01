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
    return Localsource.removeUserAccount(id)
}

export default {
    getUserFromLocalSource, checkUserFromLocalSource, RemoveUserPendingRequestFromLocalSource, RemoveUserAccountFromLocalSource
}