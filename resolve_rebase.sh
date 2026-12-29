#!/usr/bin/env bash
# A lancer a la racine du projet, pendant le rebase en cours.
set -euo pipefail

[ -d .git/rebase-merge ] || { echo "Aucun rebase en cours : rien a faire."; exit 1; }
[ "$(git rev-parse --short=7 REBASE_HEAD)" = "dc5d152" ] || { echo "Pas le commit attendu : arret."; exit 1; }

# garder <haut|bas> <fichier> : ne tranche que les blocs en conflit
garder() {
  awk -v side="$1" '
    /^<<<<<<< / {s="haut"; next}
    /^=======$/ && s=="haut" {s="bas"; next}
    /^>>>>>>> / && s=="bas" {s=""; next}
    s=="" || s==side {print}
  ' "$2" > "$2.tmp" && mv "$2.tmp" "$2"
  git add "$2"
}

garder haut src/layouts/OrganizerLayout.vue   # develop2 a retire le lien "Vue des prestations"
garder bas  src/router/index.js               # supprime les imports en double
garder bas  src/views/OfferingView.vue        # nouveau store (activity)
garder bas  src/views/PhysicalVisitsView.vue  # simple ligne vide

# Supprimes volontairement (l'un par develop2, l'autre par ton renommage)
git rm -q src/views/organizer/OrganizerActivitiesView.vue
git rm -q src/views/provider/ProviderOfferingServicesView.vue

GIT_EDITOR=true git rebase --continue
echo "Rebase termine. Lance : npm run build"
