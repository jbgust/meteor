# Distribution CloudFront de l'environnement : bucket S3 privé (OAC), HTTPS seul, certificat ACM du domaine.

resource "aws_cloudfront_origin_access_control" "s3" {
  name                              = "${local.name}-s3"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

locals {
  # Prod et préproduction : les routes de l'application (/motorDesign, /backup…), sans extension, servent
  # index.html ; les fichiers (avec extension) sont servis tels quels.
  routing_code = <<-JS
    function handler(event) {
      var request = event.request;
      var lastSegment = request.uri.substring(request.uri.lastIndexOf('/') + 1);
      if (lastSegment.indexOf('.') === -1) {
        request.uri = '/index.html';
      }
      return request;
    }
  JS

  # PR : pr-1635.rocketry.open-sky.fr est servi depuis le dossier pr-1635/ du bucket, avec le même repli sur
  # index.html. Le chemin est réécrit avant la lecture du cache : chaque PR a ses propres entrées de cache.
  # Tout autre hôte (www.rocketry…) reçoit une 404.
  pr_routing_code = <<-JS
    function handler(event) {
      var request = event.request;
      var host = request.headers.host ? request.headers.host.value.toLowerCase() : '';
      var label = host.split('.')[0];
      if (!/^pr-[0-9]+$/.test(label)) {
        return { statusCode: 404, statusDescription: 'Not Found' };
      }
      var uri = request.uri;
      var lastSegment = uri.substring(uri.lastIndexOf('/') + 1);
      if (lastSegment.indexOf('.') === -1) {
        uri = '/index.html';
      }
      request.uri = '/' + label + uri;
      return request;
    }
  JS
}

resource "aws_cloudfront_function" "routing" {
  name    = "${local.name}-routing"
  comment = local.is_pr ? "Hôte pr-<n> vers le dossier pr-<n>/, routes vers index.html" : "Routes vers index.html"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = local.is_pr ? local.pr_routing_code : local.routing_code
}

resource "aws_cloudfront_response_headers_policy" "security" {
  name = "${local.name}-security-headers"

  security_headers_config {
    strict_transport_security {
      access_control_max_age_sec = 63072000
      include_subdomains         = false
      preload                    = false
      override                   = true
    }
    content_type_options {
      override = true
    }
    frame_options {
      frame_option = "DENY"
      override     = true
    }
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }
    # Le reste de la CSP est dans la balise meta d'index.html : frame-ancestors ne fonctionne qu'en en-tête
    content_security_policy {
      content_security_policy = "frame-ancestors 'none'; object-src 'none'; base-uri 'self'"
      override                = true
    }
  }

  custom_headers_config {
    items {
      header   = "Permissions-Policy"
      value    = "camera=(), microphone=(), geolocation=(), payment=()"
      override = true
    }

    # Préproduction et PR : pas d'indexation par les moteurs de recherche
    dynamic "items" {
      for_each = local.is_prod ? [] : [1]
      content {
        header   = "X-Robots-Tag"
        value    = "noindex, nofollow"
        override = true
      }
    }
  }

  remove_headers_config {
    items {
      header = "Server"
    }
  }
}

data "aws_cloudfront_cache_policy" "caching_optimized" {
  name = "Managed-CachingOptimized"
}

locals {
  s3_origin_id = "site"
}

resource "aws_cloudfront_distribution" "site" {
  enabled             = true
  comment             = "METEOR ${var.environment} : ${var.domain_name}"
  default_root_object = local.is_pr ? null : "index.html"
  http_version        = "http2and3"
  is_ipv6_enabled     = true
  price_class         = var.price_class
  aliases             = [var.domain_name]

  origin {
    origin_id                = local.s3_origin_id
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.s3.id
  }

  default_cache_behavior {
    target_origin_id           = local.s3_origin_id
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.caching_optimized.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.security.id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.routing.arn
    }
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    acm_certificate_arn      = aws_acm_certificate_validation.site.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }
}
