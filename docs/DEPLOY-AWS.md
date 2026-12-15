# Déployer METEOR sur S3 + CloudFront (DNS chez Cloudflare)

METEOR n'a plus de back-end : le build Vite (`front-end/dist/`) est un site statique. Il est rangé dans un
bucket S3 **privé**, servi par **CloudFront** en HTTPS avec un certificat **ACM**, sous un sous-domaine d'un
domaine dont le DNS est chez **Cloudflare**. CircleCI dépose les fichiers et invalide le cache avec un rôle
IAM obtenu par **OIDC** : aucune clé d'accès AWS n'est stockée dans CircleCI.

Ce guide se suit une fois pour chaque environnement :

| Environnement | Déployé par | Contexte CircleCI | Exemple de sous-domaine |
|---|---|---|---|
| test | chaque push sur `master` (et les autres branches après validation) | `meteor-test` | `ci-meteor.<domaine>` |
| production | un tag `v*` | `meteor-prod` | `meteor.<domaine>` |

Valeurs à noter au fil des étapes (un jeu par environnement) :

| Nom | Exemple | Où il sert |
|---|---|---|
| `<domaine>` | `exemple.fr` | Cloudflare |
| `<sous-domaine>` | `ci-meteor.exemple.fr` | ACM, CloudFront, Cloudflare |
| `<bucket>` | `meteor-test-site` | S3, IAM, contexte CircleCI |
| `<account-id>` | `123456789012` | IAM |
| `<distribution-id>` | `E1A2B3C4D5E6F7` | IAM, contexte CircleCI |
| `<org-id>` | UUID CircleCI | IAM |
| `<project-id>` | UUID CircleCI | IAM |

Tout se fait dans la région **us-east-1 (Virginie du Nord)** : c'est l'une des moins chères, et le certificat
d'une distribution CloudFront doit de toute façon être créé dans cette région. L'emplacement du bucket ne
ralentit pas les visiteurs : CloudFront sert le site depuis ses points de présence dans le monde entier, et le
bucket n'est lu qu'au premier passage de chaque fichier.

---

## 1. Bucket S3 privé

Console AWS, région **us-east-1** > **S3** > **Create bucket** :

1. **Bucket type** : General purpose. **Name** : `<bucket>` (unique dans tout S3, par exemple
   `meteor-test-site` et `meteor-prod-site`).
2. **Object Ownership** : ACLs disabled (par défaut).
3. **Block Public Access** : laisser **les quatre cases cochées**. Le bucket reste privé, seul CloudFront le lit.
4. **Bucket Versioning** : facultatif (pratique pour revenir à une version précédente, coûte un peu de stockage).
5. **Default encryption** : SSE-S3 (par défaut).
6. Ne **pas** activer « Static website hosting » : CloudFront lit le bucket par l'API S3, avec OAC.

La politique du bucket (bucket policy) se pose à l'étape 3, quand la distribution existe.

## 2. Certificat ACM (validation DNS dans Cloudflare)

Console AWS, région **us-east-1** obligatoirement > **Certificate Manager** > **Request** :

1. **Request a public certificate**.
2. **Fully qualified domain name** : `<sous-domaine>`. Un seul certificat peut couvrir les deux environnements :
   ajouter les deux noms (`ci-meteor.<domaine>` et `meteor.<domaine>`).
3. **Validation method** : DNS validation. **Key algorithm** : RSA 2048. **Request**.
4. Ouvrir le certificat : pour chaque nom, ACM donne un **CNAME name** (`_xxxx.ci-meteor.<domaine>.`) et un
   **CNAME value** (`_yyyy.zzzz.acm-validations.aws.`).
5. Cloudflare > `<domaine>` > **DNS** > **Records** > **Add record**, pour chaque nom :
   - **Type** : CNAME ;
   - **Name** : le CNAME name **sans** le `.<domaine>.` final (par exemple `_xxxx.ci-meteor`) ;
   - **Target** : le CNAME value (le point final peut rester ou non) ;
   - **Proxy status** : **DNS only** (nuage gris). Obligatoire : un enregistrement proxifié ne valide pas.
6. Attendre que le certificat passe en **Issued** (quelques minutes). **Laisser ces enregistrements** :
   ACM s'en sert pour renouveler le certificat tout seul.

## 3. Distribution CloudFront

Console AWS > **CloudFront** > **Create distribution**. Selon la version de la console, les mêmes réglages sont
répartis sur un assistant en plusieurs pages ; si elle propose un plan tarifaire forfaitaire, le plan gratuit
suffit au trafic de METEOR, sinon garder le paiement à l'usage.

1. **Origin** :
   - **Origin domain** : choisir le bucket `<bucket>.s3.us-east-1.amazonaws.com` dans la liste (pas l'adresse
     « website »).
   - **Origin access** : **Origin access control settings (recommended)** > **Create new OAC** (signing
     behavior : Sign requests). Le bucket reste privé.
2. **Default cache behavior** :
   - **Viewer protocol policy** : Redirect HTTP to HTTPS ;
   - **Allowed HTTP methods** : GET, HEAD ;
   - **Compress objects automatically** : Yes ;
   - **Cache policy** : `CachingOptimized` (managée). Elle respecte les `Cache-Control` posés par le pipeline :
     un an pour `assets/*` (noms avec empreinte), revalidation pour `index.html` ;
   - **Response headers policy** : `SecurityHeadersPolicy` (managée : HSTS, `X-Content-Type-Options`,
     `X-Frame-Options`…). La CSP est déjà dans `index.html` (balise `meta`).
3. **Web Application Firewall** : ne pas l'activer (site statique sans formulaire ni API ; il est payant hors
   plan forfaitaire).
4. **Settings** :
   - **Price class** : Use all edge locations (le site est utilisé dans le monde entier ; le surcoût est
     négligeable pour quelques Mo) ;
   - **Alternate domain name (CNAME)** : `<sous-domaine>` ;
   - **Custom SSL certificate** : le certificat de l'étape 2 ;
   - **Supported HTTP versions** : HTTP/2 et HTTP/3 ;
   - **Default root object** : `index.html`.
5. **Create distribution**. Une bannière propose **Copy policy** : la copier, puis S3 > `<bucket>` >
   **Permissions** > **Bucket policy** > **Edit**, la coller et enregistrer. Elle ressemble à :

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "AllowCloudFrontServicePrincipal",
         "Effect": "Allow",
         "Principal": { "Service": "cloudfront.amazonaws.com" },
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::<bucket>/*",
         "Condition": {
           "StringEquals": {
             "AWS:SourceArn": "arn:aws:cloudfront::<account-id>:distribution/<distribution-id>"
           }
         }
       }
     ]
   }
   ```

6. **Pages d'erreur (retour vers l'application)**. L'application utilise des adresses comme `/motorDesign`
   (routeur Vue en mode history) : ces fichiers n'existent pas dans le bucket, qui répond 403 (CloudFront n'a
   pas le droit de lister le bucket). Distribution > **Error pages** > **Create custom error response**, deux
   fois :

   | HTTP error code | Customize error response | Response page path | HTTP Response code | Error caching minimum TTL |
   |---|---|---|---|---|
   | 403 | Yes | `/index.html` | 200 | 10 |
   | 404 | Yes | `/index.html` | 200 | 10 |

7. Noter l'**ID** de la distribution (`<distribution-id>`, par exemple `E1A2B3C4D5E6F7`) et son nom de domaine
   (`dxxxxxxxxxxxx.cloudfront.net`).

## 4. Sous-domaine dans Cloudflare

Cloudflare > `<domaine>` > **DNS** > **Records** > **Add record** :

- **Type** : CNAME ;
- **Name** : `ci-meteor` (ou `meteor`) ;
- **Target** : `dxxxxxxxxxxxx.cloudfront.net` ;
- **Proxy status** : **DNS only** (nuage gris). CloudFront est déjà le CDN et porte le certificat : passer
  aussi par le proxy Cloudflare doublerait le cache (une invalidation CloudFront ne viderait pas celui de
  Cloudflare) et compliquerait le TLS ;
- **TTL** : Auto.

Vérifier : `dig +short <sous-domaine>` donne des adresses CloudFront. Le site répondra après le premier
déploiement (étape 7) ; avant, `https://<sous-domaine>/` répond 403 ou renvoie vers `/index.html` vide.

## 5. Accès de CircleCI à AWS par OIDC

CircleCI signe pour chaque job un jeton OIDC (`$CIRCLE_OIDC_TOKEN_V2`) ; AWS l'échange contre des droits
temporaires d'un rôle IAM. Il n'y a aucune clé à stocker ni à faire tourner.

### 5.1 Identifiants CircleCI

- `<org-id>` : CircleCI > **Organization Settings** > **Overview** > Organization ID.
- `<project-id>` : CircleCI > projet METEOR > **Project Settings** > **Overview** > Project ID.

### 5.2 Fournisseur d'identité (une seule fois pour le compte AWS)

IAM > **Identity providers** > **Add provider** :

- **Provider type** : OpenID Connect ;
- **Provider URL** : `https://oidc.circleci.com/org/<org-id>` ;
- **Audience** : `<org-id>` ;
- **Add provider**.

### 5.3 Rôle de déploiement (un par environnement)

IAM > **Roles** > **Create role** > **Custom trust policy**. Le rôle de test n'accepte que les jobs du projet
METEOR ; celui de production, en plus, que les jobs lancés par un tag `v*`.

Rôle `meteor-deploy-test`, politique de confiance :

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::<account-id>:oidc-provider/oidc.circleci.com/org/<org-id>"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": { "oidc.circleci.com/org/<org-id>:aud": "<org-id>" },
        "StringLike": { "oidc.circleci.com/org/<org-id>:sub": "org/<org-id>/project/<project-id>/user/*" }
      }
    }
  ]
}
```

Rôle `meteor-deploy-prod` : même politique, avec la condition `sub` restreinte aux tags :

```json
"StringLike": {
  "oidc.circleci.com/org/<org-id>:sub": "org/<org-id>/project/<project-id>/user/*/vcs-origin/*/vcs-ref/refs/tags/v*"
}
```

Ne pas attacher de politique managée. Après la création, onglet **Permissions** > **Add permissions** >
**Create inline policy** > JSON (remplacer `<bucket>` et `<distribution-id>` par ceux de l'environnement) :

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ListBucket",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::<bucket>"
    },
    {
      "Sid": "WriteSite",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::<bucket>/*"
    },
    {
      "Sid": "InvalidateCache",
      "Effect": "Allow",
      "Action": "cloudfront:CreateInvalidation",
      "Resource": "arn:aws:cloudfront::<account-id>:distribution/<distribution-id>"
    }
  ]
}
```

Noter l'ARN du rôle : `arn:aws:iam::<account-id>:role/meteor-deploy-test` (et `-prod`).

## 6. Contextes CircleCI

CircleCI > **Organization Settings** > **Contexts** > **Create Context**, deux fois : `meteor-test` et
`meteor-prod`. Dans chacun, **Add Environment Variable** :

| Variable | Valeur |
|---|---|
| `AWS_ROLE_ARN` | ARN du rôle de l'environnement (étape 5.3) |
| `S3_BUCKET` | `<bucket>` |
| `CLOUDFRONT_DISTRIBUTION_ID` | `<distribution-id>` |
| `SITE_URL` | `https://<sous-domaine>` (sans `/` final) |

Aucune de ces valeurs n'est secrète, mais les contextes ont deux avantages : le pipeline utilise les mêmes noms
pour les deux environnements, et un job qui utilise un contexte reçoit le jeton OIDC. Pour réserver la
production, on peut en plus restreindre le contexte `meteor-prod` (onglet du contexte : groupe de sécurité ou
restriction par expression sur le tag) ; le rôle de production n'accepte de toute façon que les tags `v*`.

Les anciennes variables du projet (mot de passe du compte de test, accès SSH au serveur) ne servent plus au
pipeline ; les supprimer quand l'ancien serveur est arrêté.

## 7. Premier déploiement et vérification

1. Pousser sur `master` : le workflow `build-test-and-deploy` enchaîne `install`, `unit-test`, `build-test`,
   `e2e-test` puis `deploy-test`.
2. Le job `deploy-test` :
   - envoie `assets/` avec `Cache-Control: public, max-age=31536000, immutable`, puis `index.html`, le favicon
     et `version.json` avec `Cache-Control: no-cache`, et retire les fichiers des versions précédentes ;
   - invalide `/*` dans CloudFront ;
   - attend que `SITE_URL/version.json` donne le commit déployé.
3. Vérifier à la main :
   - `https://<sous-domaine>/` affiche METEOR (« Meteor CI » dans la barre en environnement de test) ;
   - `https://<sous-domaine>/motorDesign`, rechargé dans le navigateur, affiche l'outil (et non une erreur 403) ;
   - `http://<sous-domaine>/` redirige vers HTTPS ;
   - `curl -I https://<sous-domaine>/assets/<un fichier>.js` montre `cache-control: public, max-age=31536000, immutable`.
4. Production : un tag `v*` lance `build-prod` (mode production), `e2e-prod` puis `deploy-prod` avec le contexte
   `meteor-prod`.

## Dépannage

| Symptôme | Cause probable |
|---|---|
| `Not authorized to perform sts:AssumeRoleWithWebIdentity` | `aud` différent de `<org-id>`, `sub` qui ne correspond pas (projet, ou tag pour la production), ou job sans contexte (pas de jeton OIDC). |
| `AccessDenied` sur `s3 sync` | `<bucket>` différent entre le contexte et la politique du rôle, ou `s3:ListBucket` posé sur `<bucket>/*` au lieu de `<bucket>`. |
| 403 sur toutes les pages | Politique du bucket absente ou avec un autre `<distribution-id>` (étape 3.5). |
| 403 seulement en rechargeant `/motorDesign` | Pages d'erreur 403 et 404 vers `/index.html` manquantes (étape 3.6). |
| Erreur de certificat dans le navigateur | Certificat créé hors us-east-1, nom alternatif absent de la distribution, ou enregistrement Cloudflare proxifié (nuage orange). |
| L'ancienne version reste affichée | Invalidation encore en cours (une à deux minutes) ; `index.html` est revalidé à chaque visite. |

## Coût indicatif

Le site pèse quelques Mo. Le stockage S3 coûte quelques centimes par mois ; CloudFront facture le trafic sortant
et les requêtes au-delà de son offre gratuite permanente (1 To et 10 millions de requêtes par mois), et les
1 000 premiers chemins invalidés chaque mois sont gratuits (`/*` compte pour un). Le certificat ACM public est
gratuit.
