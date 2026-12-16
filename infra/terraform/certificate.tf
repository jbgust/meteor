# Certificat ACM (gratuit) du domaine de l'environnement, en us-east-1 pour CloudFront, validé par DNS chez Cloudflare.
# Environnement pr : un seul certificat *.rocketry.open-sky.fr pour toutes les PR.

resource "aws_acm_certificate" "site" {
  provider          = aws.us_east_1
  domain_name       = var.domain_name
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }
}

# ACM demande le même CNAME de validation pour rocketry.open-sky.fr (prod) et *.rocketry.open-sky.fr (pr) : il n'est
# créé qu'une fois, par prod. pr s'appuie dessus sans le gérer (transfert de pr vers prod : infra/README.md).
locals {
  certificate_validation = one(aws_acm_certificate.site.domain_validation_options)
}

resource "cloudflare_dns_record" "certificate_validation" {
  for_each = toset(local.is_pr ? [] : [var.domain_name])

  zone_id = var.cloudflare_zone_id
  name    = trimsuffix(local.certificate_validation.resource_record_name, ".")
  type    = local.certificate_validation.resource_record_type
  content = trimsuffix(local.certificate_validation.resource_record_value, ".")
  ttl     = 1 # automatique
  proxied = false
  comment = "Validation ACM ${var.domain_name} (Terraform, ${local.name})"
}

resource "aws_acm_certificate_validation" "site" {
  provider                = aws.us_east_1
  certificate_arn         = aws_acm_certificate.site.arn
  validation_record_fqdns = [trimsuffix(local.certificate_validation.resource_record_name, ".")]
  depends_on              = [cloudflare_dns_record.certificate_validation]
}
