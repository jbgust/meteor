output "site_url" {
  description = "URL of the site"
  value       = local.custom_domain ? "https://${var.domain_names[0]}" : "https://${aws_cloudfront_distribution.site.domain_name}"
}

output "cloudfront_domain_name" {
  description = "Domain of the distribution (target of the DNS record of a custom domain)"
  value       = aws_cloudfront_distribution.site.domain_name
}

output "cloudfront_distribution_id" {
  value = aws_cloudfront_distribution.site.id
}

output "api_function_name" {
  value = aws_lambda_function.api.function_name
}

output "site_bucket" {
  value = aws_s3_bucket.site.id
}
