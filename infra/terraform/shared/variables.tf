variable "aws_region" {
  description = "Région par défaut (les fournisseurs OIDC et les budgets sont globaux)."
  type        = string
  default     = "eu-west-3"
}

variable "circleci_org_id" {
  description = "Identifiant (UUID) de l'organisation CircleCI : Organization Settings > Overview."
  type        = string

  validation {
    condition     = can(regex("^[0-9a-f-]{36}$", var.circleci_org_id))
    error_message = "circleci_org_id : UUID de l'organisation CircleCI."
  }
}

variable "create_github_oidc_provider" {
  description = "Crée le fournisseur OIDC de GitHub Actions. false s'il existe déjà dans le compte (un seul par compte)."
  type        = bool
  default     = true
}

variable "budget_alert_email" {
  description = "Adresse prévenue quand le coût mensuel du compte dépasse monthly_budget_usd (pas de budget si vide)."
  type        = string
  default     = ""
}

variable "monthly_budget_usd" {
  description = "Budget mensuel du compte AWS, en USD."
  type        = number
  default     = 5
}
