# Valeurs non secrètes, à reporter dans les contextes CircleCI (meteor-prod, meteor-preprod, meteor-pr)
# et, pour pr, dans les variables du dépôt GitHub (Settings > Secrets and variables > Actions > Variables).

output "site_url" {
  description = "Adresse du site (pr : modèle, le job remplace * par pr-<numéro>)"
  value       = "https://${var.domain_name}"
}

output "aws_region" {
  value = var.aws_region
}

output "s3_bucket" {
  description = "Bucket du site (S3_BUCKET)"
  value       = aws_s3_bucket.site.id
}

output "cloudfront_distribution_id" {
  description = "Distribution (CLOUDFRONT_DISTRIBUTION_ID)"
  value       = aws_cloudfront_distribution.site.id
}

output "cloudfront_domain_name" {
  description = "Domaine de la distribution, cible du CNAME Cloudflare"
  value       = aws_cloudfront_distribution.site.domain_name
}

output "circleci_role_arn" {
  description = "Rôle assumé par CircleCI (AWS_ROLE_ARN)"
  value       = aws_iam_role.circleci_deploy.arn
}

output "github_cleanup_role_arn" {
  description = "Rôle assumé par la GitHub Action de nettoyage (environnement pr seulement)"
  value       = local.is_pr ? aws_iam_role.github_cleanup[0].arn : null
}
