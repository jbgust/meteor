# Enregistrement du site chez Cloudflare, en « DNS only » (nuage gris) : Cloudflare ne fait que le DNS.
# Environnement pr : un seul enregistrement *.rocketry, créé une fois pour toutes les PR.

resource "cloudflare_dns_record" "site" {
  zone_id = var.cloudflare_zone_id
  name    = var.domain_name
  type    = "CNAME"
  content = aws_cloudfront_distribution.site.domain_name
  ttl     = 1 # automatique
  proxied = false
  comment = "METEOR ${var.environment} : distribution CloudFront (Terraform)"
}
