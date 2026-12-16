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

  # Référence git autorisée à déployer chaque environnement
  deploy_ref = {
    prod    = "refs/tags/v*"
    preprod = "refs/heads/master"
    pr      = "refs/heads/*"
  }[var.environment]

  # Les PR sont servies depuis le dossier pr-<numéro>/ du bucket ; prod et préproduction depuis sa racine
  deploy_prefix = local.is_pr ? "pr-*" : "*"
}
