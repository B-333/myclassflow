# Hébergement du site : réglages à appliquer

Le site est servi par **Coolify sur `ovhperso`** (VPS OVH de Benoist, `37.59.123.51`) : Traefik, le proxy de Coolify, termine le HTTPS ; derrière lui, un conteneur nginx (image construite par Nixpacks depuis `main`) sert la racine du dépôt telle quelle. Ces réglages se font dans l'interface Coolify (`coolify.benoist-de-montgrand.fr`), application « MCF-Landing-Page ». **Rien n'est appliqué sans le go de Joseph** ; Benoist a la main sur le serveur.

Constat du 21/10 (vérifié par `curl`) :

| Point | Aujourd'hui | Attendu |
|---|---|---|
| `http://myclassflow.fr/` | 302 vers https (307 le 30/11) | 301 |
| `https://myclassflow.fr/enseignants` | 301 vers **`http://`**`myclassflow.fr/enseignants/`, puis 302 vers https | une seule 301 vers `https://myclassflow.fr/enseignants/` |
| Adresse inexistante | 200 avec la page d'accueil | 404 avec `404.html` |
| `/outils/`, `/docs/`, `/tests/`, `/.github/`, `/.claude/`, `package.json` | publics (200 ou 403) | 404 |
| Cache | aucun `Cache-Control` | images, CSS, JS : 7 jours ; HTML : revalidé |
| `www.myclassflow.fr` | DNS vers le serveur, mais aucune route (404 en http, échec TLS en https) | 301 vers `https://myclassflow.fr/` |

## 1. nginx : configuration versionnée dans le dépôt

**Cause du 200 sur une adresse inexistante** (vérifiée dans le code de Coolify, `bootstrap/helpers/shared.php`, `defaultNginxConfiguration('spa')`) : l'application est très probablement en mode static avec « Is it a SPA? » coché (à confirmer dans Coolify), donc `try_files $uri $uri/ /index.html`. En mode static, Coolify **écrase** tout `nginx.conf` du dépôt (`ApplicationDeploymentJob::build_static_image`) : un fichier du dépôt ne suffit pas, il faut un geste dans Coolify.

La configuration est désormais dans le dépôt : [`deploiement/nginx.conf`](../deploiement/nginx.conf) (vrai 404, `absolute_redirect off`, chemins privés et fichiers cachés en 404, cache, gzip), avec un [`Dockerfile`](../Dockerfile) qui ne copie que les fichiers publiés (`.dockerignore`). Le workflow `Serveur nginx` construit l'image et vérifie les réponses ([`tests/serveur.sh`](../tests/serveur.sh)) à chaque PR, dans les deux modes ci-dessous.

Geste Coolify (application « MCF-Landing-Page », serveur `ovhperso` de Benoist), **au choix** :

- **A (recommandé) — build pack Dockerfile** : Configuration › General › Build Pack : `Dockerfile` (Dockerfile Location `/Dockerfile`, Base Directory `/`), Ports Exposes `80`, puis Save et Redeploy. Ensuite toute évolution passe par une PR.
- **B — sans changer de build pack** : Configuration › General : décocher « Is it a SPA? » et coller le contenu de `deploiement/nginx.conf` dans « Custom Nginx Configuration », puis Save et Redeploy. À recoller à chaque modification du fichier.

Contrôles après application :

```sh
curl -sI https://myclassflow.fr/enseignants | grep -i '^location'      # location: /enseignants/
curl -s -o /dev/null -w '%{http_code}\n' https://myclassflow.fr/inexistant/   # 404
curl -s -o /dev/null -w '%{http_code}\n' https://myclassflow.fr/.claude/settings.json  # 404
curl -s -o /dev/null -w '%{http_code}\n' https://myclassflow.fr/outils/generer.mjs     # 404
curl -sI https://myclassflow.fr/assets/css/base.css | grep -i cache-control
```

## 2. Traefik : 301 et `www` (Coolify uniquement)

Coolify pose un middleware `redirect-to-https` **temporaire** (302/307), déclaré à l'identique par **chaque conteneur** du serveur. Ne jamais lui ajouter `permanent=true` sur la seule landing : Traefik verrait deux définitions différentes du même middleware et pourrait l'écarter pour toutes les applications d'`ovhperso`.

Gestes (application « MCF-Landing-Page » › Configuration › General, bloc Domains) :

- **Domaines** : `https://myclassflow.fr,https://www.myclassflow.fr`, direction de redirection **« Redirect to non-www »** (Coolify génère le certificat de `www` et la redirection).
- **Coolify ≥ v4.5.0** (oct. 2026, PR coollabsio/coolify#12233) : **« Redirect type » : Permanent**. S'applique à http → https et à `www` → apex, sous un middleware à part (`redirect-to-https-permanent`), sans toucher aux autres applications.
- **Coolify plus ancien** : ne pas bricoler les labels partagés ; mettre Coolify à jour (Benoist) ou, à défaut, dans « Container Labels » déclarer un middleware propre à la landing (`mcf-landing-https`, `redirectscheme.scheme=https`, `redirectscheme.permanent=true`) et le substituer à `redirect-to-https` sur le routeur http de la landing seulement.

Puis Save et Redeploy. Prévenir Benoist avant (son serveur).

Contrôles :

```sh
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://myclassflow.fr/        # 301 https://myclassflow.fr/
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' https://www.myclassflow.fr/   # 301 https://myclassflow.fr/
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://www.myclassflow.fr/    # 301 (une seule redirection idéalement)
```

## Retour arrière

A : remettre le build pack Nixpacks (mode static, « Is it a SPA? » coché), Redeploy. B : vider « Custom Nginx Configuration », recocher « Is it a SPA? », Redeploy. Puis retirer les labels ajoutés. Le site revient au comportement actuel. Le domaine `www` peut être retiré de la liste des domaines.

## Indexation Google (Search Console, 30/11/2026)

25 pages indexées sur les 26 du sitemap ; 5 adresses non indexées. L'export ne donne pas les adresses : diagnostic par recoupement (site en ligne, historique du dépôt).

| Motif | Adresse probable | Traitement |
|---|---|---|
| Page avec redirection | `http://myclassflow.fr/` (ou `www`) | Normal : l'adresse finale est `https://myclassflow.fr/`. Le serveur répond 302 au lieu de 301 : réglage Traefik ci-dessus (§ 2). |
| Bloquée par robots.txt | Adresse vue avant la mise en ligne (graphique dès le 19/10, domaine alors parqué chez le registrar) | Le `robots.txt` actuel autorise tout : « Valider la correction » suffit. |
| Détectée / explorée, non indexée (3) | `/presentation/content.html` (lu par le script de `/presentation/`, sans `noindex` jusqu'ici), `/salon/` et les anciens PDF `assets/docs/modele-*.pdf` (retirés, mais le serveur renvoie l'accueil en 200 au lieu d'un 404) | `noindex` ajouté sur `content.html`, lien du pied vers `/presentation/` en `nofollow`. Les adresses retirées disparaîtront avec le vrai 404 (§ 1). |
