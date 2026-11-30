#!/usr/bin/env bash
# Contrôle de la configuration nginx du site (deploiement/nginx.conf) sur l'image du Dockerfile.
# Usage : tests/serveur.sh [adresse]   (défaut http://localhost:8080, conteneur déjà lancé)
set -u
BASE="${1:-http://localhost:8080}"
echecs=0

verifier() { # description, attendu, obtenu
  if [ "$3" = "$2" ]; then echo "ok   $1 : $3"; else echo "ÉCHEC $1 : attendu « $2 », obtenu « $3 »"; echecs=$((echecs + 1)); fi
}
code() { curl -s -o /dev/null -w '%{http_code}' "$BASE$1"; }
entete() { # chemin, en-tête, options curl…
  curl -s -D - -o /dev/null "${@:3}" "$BASE$1" | tr -d '\r' | grep -i "^$2:" | head -1 | cut -d' ' -f2-
}

verifier "accueil" 200 "$(code /)"
verifier "page" 200 "$(code /enseignants/)"
verifier "redirection sans barre : code" 301 "$(code /enseignants)"
verifier "redirection sans barre : adresse relative" "/enseignants/" "$(entete /enseignants location)"
verifier "adresse inexistante" 404 "$(code /inexistant/)"
verifier "ancien PDF retiré" 404 "$(code /assets/docs/modele-fiche.pdf)"
verifier "ancienne page /salon/" 404 "$(code /salon/)"
verifier "page 404 servie" 1 "$(curl -s "$BASE/inexistant/" | grep -c -m1 "Cette page n'existe pas")"
for chemin in /outils/generer.mjs /docs/hebergement.md /tests/serveur.sh /.github/workflows/serveur.yml \
  /.claude/settings.json /.git/config /.nvmrc /package.json /renovate.json /Dockerfile /deploiement/nginx.conf; do
  verifier "privé $chemin" 404 "$(code "$chemin")"
done
verifier "robots.txt" 200 "$(code /robots.txt)"
verifier "sitemap.xml" 200 "$(code /sitemap.xml)"
verifier "cache HTML" "no-cache" "$(entete / cache-control)"
verifier "cache 404" "no-cache" "$(entete /inexistant/ cache-control)"
verifier "cache CSS" "public, max-age=604800" "$(entete /assets/css/base.css cache-control)"
verifier "gzip CSS" "gzip" "$(entete /assets/css/base.css content-encoding -H 'Accept-Encoding: gzip')"

echo "$echecs échec(s)"
[ "$echecs" -eq 0 ]
