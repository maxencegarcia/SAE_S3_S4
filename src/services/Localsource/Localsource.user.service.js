

import {userRoles, users, userStatus} from "../../data/users.js";


const usersList = [...users];


let CURRENT_USER_ID=usersList.length;

function getUser() {
    return JSON.parse(localStorage.getItem('user') || 'null')
}

function getUserWithRole(role) {
    const user = getUser();
    return user?.role === role ? user : null;
}

function checkCorrectPassword(login, password) {
    let error_res=   {error : 1 , status : 404, data : "Login inexistant ou mot de passe incorrect" };

    for (let i=0; i<usersList.length; i++) {
        let user = usersList[i];
        if (user.login===login) {
            return user.password===password
                ?  { error : 0, status : 200 ,data : {id: user.id, login: user.login, role: user.role} }
                : error_res;

        }
    }

    return  error_res;
}


function searchUser(login) {
    for (let i=0; i<usersList.length; i++) {
        let user = usersList[i];
        if (user.login===login) {
            return  { error : 0, status : 200 ,data : "Login déja existant" };
        }
    }
    return {error : 1 , status : 404, data : "Utilisateur inexistant" };
}



function createPendingProvider(name, email) {
    const user = {id : ++CURRENT_USER_ID,
        name : name,
        email : email,
        role : userRoles.PROVIDER,
        status : userStatus.PENDING,
        password : '',
        login : ''
    };
    usersList.push(user);
}



export default {
    checkCorrectPassword,  searchUser, getUserWithRole, createPendingProvider
}