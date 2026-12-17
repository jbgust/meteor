# Rôles IAM assumés par OIDC, sans aucune clé AWS stockée :
# - CircleCI dépose les fichiers et invalide le cache (jeton $CIRCLE_OIDC_TOKEN_V3) ;
# - environnement pr : une GitHub Action supprime le dossier d'une PR à sa fermeture.
# Les fournisseurs OIDC sont communs au compte : ils sont créés par infra/terraform/shared.

data "aws_iam_openid_connect_provider" "circleci" {
  url = "https://oidc.circleci.com/org/${var.circleci_org_id}"
}

locals {
  circleci_issuer = "oidc.circleci.com/org/${var.circleci_org_id}"

  # sub du jeton V3. Les « : » des valeurs sont encodés (%3A) par CircleCI : une branche ne peut pas imiter la suite.
  circleci_sub = join(":", [
    "org", var.circleci_org_id,
    "project", var.circleci_project_id,
    "user", "*",
    "checkout-source", local.repository_source,
    "checkout-ref", local.deploy_ref,
    "config-source", local.repository_source,
    "config-ref", "*",
  ])
}

data "aws_iam_policy_document" "circleci_trust" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]
    principals {
      type        = "Federated"
      identifiers = [data.aws_iam_openid_connect_provider.circleci.arn]
    }
    condition {
      test     = "StringEquals"
      variable = "${local.circleci_issuer}:aud"
      values   = [var.circleci_org_id]
    }
    condition {
      test     = "StringEquals"
      variable = "${local.circleci_issuer}:oidc.circleci.com/project-id"
      values   = [var.circleci_project_id]
    }
    # prod : tags X.Y.Z ; preprod : main ; pr : toute branche du dépôt (le job vérifie qu'une PR est ouverte)
    condition {
      test     = "StringLike"
      variable = "${local.circleci_issuer}:sub"
      values   = [local.circleci_sub]
    }
    # prod : jamais les tags vX.Y.Z de l'application avec serveur
    dynamic "condition" {
      for_each = local.excluded_ref == null ? [] : [local.excluded_ref]
      content {
        test     = "StringNotLike"
        variable = "${local.circleci_issuer}:sub"
        values   = ["*:checkout-ref:${condition.value}:*"]
      }
    }
  }
}

resource "aws_iam_role" "circleci_deploy" {
  name                 = "${local.name}-circleci-deploy"
  description          = "CircleCI : déploiement de METEOR ${var.environment} (${var.domain_name})"
  assume_role_policy   = data.aws_iam_policy_document.circleci_trust.json
  max_session_duration = 3600
}

data "aws_iam_policy_document" "circleci_deploy" {
  statement {
    sid       = "ListSite"
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.site.arn]
    dynamic "condition" {
      for_each = local.is_pr ? [1] : []
      content {
        test     = "StringLike"
        variable = "s3:prefix"
        values   = ["pr-*"]
      }
    }
  }

  statement {
    sid       = "WriteSite"
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.site.arn}/${local.deploy_prefix}"]
  }

  statement {
    sid       = "InvalidateCache"
    actions   = ["cloudfront:CreateInvalidation", "cloudfront:GetInvalidation"]
    resources = [aws_cloudfront_distribution.site.arn]
  }
}

resource "aws_iam_role_policy" "circleci_deploy" {
  name   = "deploy"
  role   = aws_iam_role.circleci_deploy.id
  policy = data.aws_iam_policy_document.circleci_deploy.json
}

# Environnement pr : nettoyage par GitHub Action (événement pull_request, type closed)

data "aws_iam_openid_connect_provider" "github" {
  count = local.is_pr ? 1 : 0
  url   = "https://token.actions.githubusercontent.com"
}

data "aws_iam_policy_document" "github_cleanup_trust" {
  count = local.is_pr ? 1 : 0

  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]
    principals {
      type        = "Federated"
      identifiers = [data.aws_iam_openid_connect_provider.github[0].arn]
    }
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }
    # sub d'un workflow déclenché par pull_request : uniquement ce dépôt
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:${var.github_repository}:pull_request"]
    }
  }
}

resource "aws_iam_role" "github_cleanup" {
  count                = local.is_pr ? 1 : 0
  name                 = "${local.name}-github-cleanup"
  description          = "GitHub Actions : suppression du dossier pr-<numéro>/ à la fermeture d'une PR"
  assume_role_policy   = data.aws_iam_policy_document.github_cleanup_trust[0].json
  max_session_duration = 3600
}

data "aws_iam_policy_document" "github_cleanup" {
  count = local.is_pr ? 1 : 0

  statement {
    sid       = "ListPrFolders"
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.site.arn]
    condition {
      test     = "StringLike"
      variable = "s3:prefix"
      values   = ["pr-*"]
    }
  }

  statement {
    sid       = "DeletePrFolders"
    actions   = ["s3:DeleteObject"]
    resources = ["${aws_s3_bucket.site.arn}/pr-*"]
  }
}

resource "aws_iam_role_policy" "github_cleanup" {
  count  = local.is_pr ? 1 : 0
  name   = "cleanup"
  role   = aws_iam_role.github_cleanup[0].id
  policy = data.aws_iam_policy_document.github_cleanup[0].json
}
