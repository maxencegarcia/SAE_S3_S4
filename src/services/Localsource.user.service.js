import { utilisateurs } from "../data/usersDatas.js";
import { pendingrequest } from "../data/usersDatas.js";
import { sauvegarderUtilisateurs } from "../data/usersDatas.js";
import router from "../router/index.js";

function getUser(login, password) {
    let error_res=   {error : 1 , status : 404, datas : "Login inexistant ou mot de passe incorrect" };
    for (let i=0; i<utilisateurs.length; i++) {
        let utilisateur = utilisateurs[i];
        if (utilisateur.login===login) {
            return utilisateur.password===password
                ?  { error : 0, status : 200 ,datas : {id: utilisateur.id, login: utilisateur.login, role: utilisateur.role} }
                : error_res;

        }
    }
    return  error_res;
}
function checkUser(login, password, email, role, redirect) {
    let error_res=   {error : 1 , status : 404, datas : "Login ou email deja existant impossible de creer des doublon" };
    let id = 0;
    for (let i=0; i<utilisateurs.length; i++) {
        let utilisateur = utilisateurs[i];
        if (utilisateur.login===login || utilisateur.email===email) {
            return error_res;
        }
        id ++;
    }
    console.log(id);
    id ++;
    addUser(login, password, email, role, id, redirect);
    console.log("pas boucle");
    if (redirect === "1"){
        console.log("boucle");
        router.push('/login')
    }
    return  { error : 0, status : 200 ,datas : "login disponible" };
}

function addUser(login, password, email, role, id, redirect) {
    const user = {login, password, id, role, mail: email};
    if(role === "presta" && redirect === "1"){
        pendingrequest.value.push(user);
    }else{
        utilisateurs.push(user);
        sauvegarderUtilisateurs()
    }
    return { error: 0, status: 201, datas: user }
}
function removeUserpending(id) {
    const index = pendingrequest.value.findIndex(u => u.id === id);
    if(index>-1){
        pendingrequest.value.splice(index, 1);
    }
}
function removeUserAccount(id){
    const index = utilisateurs.findIndex(u => u.id === id);
    if(index>-1){
        utilisateurs.splice(index, 1);
        sauvegarderUtilisateurs()
    }
}
function ModifyAccount(id, login, password, email){
    const user = utilisateurs.find(u => u.id === id);
        if (login !== '' && login !== undefined)
            user.login = login
        if (password !== '' && password !== undefined)
            user.password = password
        if (email !== '' && email !== undefined)
            user.email = email;
    sauvegarderUtilisateurs()
    return {error: 0, status: 200, datas: {id: user.id, login: user.login, role: user.role}}
}

export default {
    getUser, checkUser, addUser, removeUserpending, removeUserAccount, ModifyAccount
}