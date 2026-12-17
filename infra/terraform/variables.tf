variable "project" {
  description = "Nom du projet, préfixe des ressources AWS."
  type        = string
  default     = "meteor"
}

variable "environment" {
  description = "Environnement : prod (tags X.Y.Z), preprod (main) ou pr (toutes les PR, une seule distribution)."
  type        = string

  validation {
    condition     = contains(["prod", "preprod", "pr"], var.environment)
    error_message = "environment : prod, preprod ou pr."
  }
}

variable "aws_region" {
  description = "Région du bucket du site et des autres ressources régionales (us-east-1, comme le certificat ACM)."
  type        = string
  default     = "us-east-1"
}

variable "domain_name" {
  description = "Nom de domaine servi : rocketry.open-sky.fr, preprod.rocketry.open-sky.fr ou *.rocketry.open-sky.fr (PR)."
  type        = string
}

variable "cloudflare_zone_id" {
  description = "Identifiant de la zone Cloudflare open-sky.fr (non secret)."
  type        = string

  validation {
    condition     = can(regex("^[0-9a-f]{32}$", var.cloudflare_zone_id))
    error_message = "cloudflare_zone_id : 32 caractères hexadécimaux (tableau de bord Cloudflare, page de la zone)."
  }
}

variable "circleci_org_id" {
  description = "Identifiant (UUID) de l'organisation CircleCI : Organization Settings > Overview."
  type        = string

  validation {
    condition     = can(regex("^[0-9a-f-]{36}$", var.circleci_org_id))
    error_message = "circleci_org_id : UUID de l'organisation CircleCI."
  }
}

variable "circleci_project_id" {
  description = "Identifiant (UUID) du projet CircleCI : Project Settings > Overview."
  type        = string

  validation {
    condition     = can(regex("^[0-9a-f-]{36}$", var.circleci_project_id))
    error_message = "circleci_project_id : UUID du projet CircleCI."
  }
}

variable "github_repository" {
  description = "Dépôt GitHub (propriétaire/nom) : seuls ses pipelines CircleCI déploient, seules ses GitHub Actions nettoient."
  type        = string
  default     = "jbgust/meteor"
}

variable "price_class" {
  description = "Classe de prix CloudFront : PriceClass_100 (Europe, Amérique du Nord) est la moins chère."
  type        = string
  default     = "PriceClass_100"
}

variable "force_destroy_bucket" {
  description = "Permet à terraform destroy de supprimer le bucket avec ses fichiers (préproduction, PR)."
  type        = bool
  default     = false
}
