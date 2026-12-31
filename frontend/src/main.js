import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import i18n from './i18n'
import './assets/styles.css'
import {createPinia} from "pinia";
import 'bootstrap/dist/css/bootstrap.min.css'


createApp(App)
    .use(router).use(createPinia()).use(i18n)
    .mount('#app')

