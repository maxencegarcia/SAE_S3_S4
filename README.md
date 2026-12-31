npm run build
npm run dev
node server.js

npm install express mysql2 cors bcrypt


prestataire
login :
presta
password :
mdp

organisateur :
login : 
orgaadmin
password :
admin123

utilisateur :
login :
user
password :
user




# Vue 3 + Vite

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about IDE Support for Vue in the [Vue Docs Scaling up Guide](https://vuejs.org/guide/scaling-up/tooling.html#ide-support).

---

## Notes de lancement

commande importante pour le launch : npm run dev dans le doss webperso

et pour create : 

Need to install the following packages:
  create-vite@9.0.7
Ok to proceed? (y) y
│
◇  Select a framework:
│  Vue
│
◇  Select a variant:
│  JavaScript
│
◇  Install with npm and start now?
│  Yes
│
◇  Scaffolding project in /home/debianfixe/Documents/script/webperso/webperso...
│
◇  Installing dependencies with npm...

added 37 packages, and audited 38 packages in 8s

10 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
│
◇  Starting dev server...

> webperso@0.0.0 dev
> vite


  VITE v8.0.16  ready in 423 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
^C


node server.js

npm install express mysql2 cors bcrypt


## API (backend)

1. Créer une base MySQL vide puis y importer `backend/sql/database.sql` (le script supprime et recrée les tables ; MySQL 8.0.13 ou plus récent) :
   `mysql -u <utilisateur> -p <base> < backend/sql/database.sql`
2. Copier `backend/.env.example` en `backend/.env` et le compléter.
3. `cd backend && npm install && npm run dev`

Swagger : http://localhost:3000/api-docs. Appeler `POST /auth/login`, puis coller le `sessionId` dans **Authorize** pour tester les routes protégées.

Format des réponses : `{ error: 0, status: 200, data: { visits: [...] } }`, ou `{ error: 1, status: 404, data: "message" }` en cas d'erreur.
