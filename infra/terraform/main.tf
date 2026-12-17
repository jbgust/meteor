locals {
  name    = "${var.project}-${var.environment}"
  is_pr   = var.environment == "pr"
  is_prod = var.environment == "prod"

  tags = {
    Project     = var.project
    Environment = var.environment
    ManagedBy   = "terraform"
  }

  # Dépôt tel qu'il apparaît dans le jeton OIDC CircleCI V3 (checkout-source, config-source)
  repository_source = "github.com/${var.github_repository}"

  # Référence git autorisée à déployer chaque environnement. La production accepte les tags X.Y.Z ; les tags vX.Y.Z
  # (application avec serveur, branche master) sont exclus par excluded_ref. IAM ne connaît que * et ? : le
  # filtre précis (^\d+\.\d+\.\d+$) est dans .circleci/config.yml.
  deploy_ref = {
    prod    = "refs/tags/*"
    preprod = "refs/heads/main"
    pr      = "refs/heads/*"
  }[var.environment]

  # Référence refusée même si elle correspond à deploy_ref (null : aucune)
  excluded_ref = local.is_prod ? "refs/tags/v*" : null

  # Les PR sont servies depuis le dossier pr-<numéro>/ du bucket ; prod et préproduction depuis sa racine
  deploy_prefix = local.is_pr ? "pr-*" : "*"
}
