# Infrastructure METEOR (Terraform, AWS)

```
navigateur ──HTTPS──▶ CloudFront ──┬── /*      ──OAC──▶ S3 privé (site Vue, front-end/dist)
                    (WAF optionnel)└── /api/*  ──OAC──▶ URL de fonction Lambda (AWS_IAM) ──▶ Lambda Java 25 (JSRM)
```

- **Un seul domaine** : le site et l'API sont servis par la même distribution, donc pas de CORS.
- **Aucune base de données, aucun compte** : l'API est sans état, les moteurs, propergols et fusées sont
  enregistrés dans le navigateur (localStorage).
- **Déploiement** : `terraform apply` publie le jar de la Lambda (`back-end/target/RocketMotorDesign-lambda.jar`)
  et le site (`front-end/dist`). Le pipeline CircleCI le fait (master → test, tag `v*` → prod).

## Sécurité

- Bucket S3 privé (Block Public Access, chiffrement, TLS obligatoire), lisible uniquement par la distribution (OAC).
- URL de fonction Lambda en `AWS_IAM` : seule la distribution peut l'appeler (OAC signé SigV4). Le front envoie
  le haché SHA-256 du corps (`x-amz-content-sha256`), exigé par CloudFront pour signer les POST.
- Rôle IAM minimal (journaux CloudWatch uniquement), en-têtes de sécurité (HSTS, CSP `frame-ancestors`, nosniff,
  `X-Frame-Options: DENY`), HTTPS seul (redirection HTTP → HTTPS), TLS 1.2 minimum avec un domaine personnalisé.
- Côté API : taille du corps limitée (512 Ko), dimensions de chambre bornées, nom de fichier d'export assaini.
- WAF optionnel (`enable_waf`) : limitation de débit par IP et règles gérées AWS.

## Coût

Pour un trafic modeste, tout tient dans le niveau gratuit ou quelques centimes par mois :
Lambda arm64 (facturée à la milliseconde, SnapStart contre les démarrages à froid), CloudFront `PriceClass_100`,
S3, journaux gardés 14 jours. Garde-fous :
- **concurrence réservée** de la Lambda (`lambda_reserved_concurrency`, 5 par défaut) : plafonne le coût d'un abus
  (les requêtes en trop reçoivent 429/503) ; mettre `-1` si le quota du compte est de 10 (comptes récents) ;
- **alerte budgétaire** (`budget_alert_email`, `monthly_budget_usd`) ;
- le WAF (~7 USD/mois) est désactivé par défaut.

## Mise en place (une fois par compte)

1. Créer le bucket des états Terraform (versionné, privé) et reporter son nom dans `terraform/env/*.s3.tfbackend` :
   ```
   aws s3api create-bucket --bucket <bucket> --region eu-west-3 --create-bucket-configuration LocationConstraint=eu-west-3
   aws s3api put-bucket-versioning --bucket <bucket> --versioning-configuration Status=Enabled
   aws s3api put-public-access-block --bucket <bucket> --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
   ```
2. Créer dans CircleCI le contexte `meteor-aws` (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`) pour un
   utilisateur ou un rôle limité à ce projet, et la variable `PROD_SITE_URL` (vérification planifiée de la prod).
3. Domaine personnalisé (optionnel) : certificat ACM en **us-east-1**, puis `domain_names` et `acm_certificate_arn`
   dans `terraform/env/prod.tfvars`, et un enregistrement DNS vers `cloudfront_domain_name`.

## Déployer à la main

```
(cd back-end && ./mvnw -B package)          # target/RocketMotorDesign-lambda.jar
(cd front-end && npm ci && npm run build)   # dist/ (--mode ci pour l'environnement test)
cd infra/terraform
terraform init -backend-config=env/test.s3.tfbackend
terraform plan  -var-file=env/test.tfvars
terraform apply -var-file=env/test.tfvars
terraform output site_url
```

Les fichiers du site sont versionnés par Vite (`assets/` mis en cache un an) ; `index.html` n'est jamais mis en
cache, une nouvelle version est donc visible sans invalidation CloudFront.
