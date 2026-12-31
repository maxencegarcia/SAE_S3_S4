<script setup>
import { useRouter } from 'vue-router'
import CartButton from '../components/CartButton.vue'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'
import UserService from '../services/user.service.js'
const router = useRouter()
async function deconnexion() {
  await UserService.logout()
  window.location.href = '/' // rechargement de la page sinon pb avec la methode précédante

}
function gerercompte() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const id = user.id
  router.push("/account")
}
</script>
<template>
  <div class="app-shell">
    <ul class="customised-nav-bar">
      <li><router-link to="/">{{ $t('nav.home') }}</router-link></li>
      <li><input type="search" :placeholder="$t('nav.search')"></li>
      <li><router-link to="/billetterie">{{ $t('nav.ticketing') }}</router-link></li>
      <li>
        <router-link to="/demande-participation">{{ $t('nav.participate') }}</router-link>
        <!-- <ul class="dropdown">
          <li>Register</li>
        </ul> -->
      </li>
      <li><a href="#" @click.prevent="deconnexion">{{ $t('nav.logout') }}</a></li>
      <li><a href="#" @click.prevent="gerercompte">{{ $t('nav.account') }}</a></li>

      <li><LanguageSwitcher /></li>
      <li class="cart-item"><CartButton /></li>
    </ul>

    <main class="page-main">
      <RouterView />
    </main>

    <footer class="site-footer"></footer>
  </div>
</template>

<style scoped> /**
 * maj pour visi de la nav bar au lieu de lien direct visible
 */
.customised-nav-bar {
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 0.85rem 1rem;
  background: #ffffff;
  border-bottom: 1px solid #dcd8cf;
  margin: 0;
  position: relative;
}

/* cart stays at the top right while the other links stay centered */
.cart-item {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
}

.customised-nav-bar li {
  margin: 0;
}

.customised-nav-bar li input[type="search"] {
  border: 1px solid #d3d1c7;
  border-radius: 999px;
  padding: 0.5rem 0.9rem;
  min-width: 180px;
  background: #f5f4ef;
}

.customised-nav-bar li a {
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 90px;
  padding: 0.55rem 1rem;
  border-radius: 999px;
  background: #534ab7;
  color: #ffffff;
  font-weight: 600;
  transition: background 0.2s ease;
}

.customised-nav-bar li a:hover {
  background: #3c3489;
}

.dropdown {
  display: none;
}
</style>

