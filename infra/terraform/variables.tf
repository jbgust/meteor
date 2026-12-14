variable "project" {
  description = "Project name, prefix of the AWS resources."
  type        = string
  default     = "meteor"
}

variable "environment" {
  description = "Environment name (test, prod)."
  type        = string

  validation {
    condition     = can(regex("^[a-z0-9-]{2,16}$", var.environment))
    error_message = "environment: 2 to 16 lowercase letters, digits or dashes."
  }
}

variable "aws_region" {
  description = "Region of the Lambda function and of the S3 bucket."
  type        = string
  default     = "eu-west-3"
}

variable "lambda_jar_path" {
  description = "Jar of the API (mvn package in back-end/)."
  type        = string
  default     = "../../back-end/target/RocketMotorDesign-lambda.jar"
}

variable "frontend_dist_path" {
  description = "Built front-end (npm run build in front-end/)."
  type        = string
  default     = "../../front-end/dist"
}

variable "lambda_memory_mb" {
  description = "Memory of the Lambda function. 1769 MB gives one full vCPU (JSRM computes on a single thread)."
  type        = number
  default     = 1769
}

variable "lambda_timeout_seconds" {
  description = "Timeout of a computation, lower than the 30 s CloudFront origin timeout."
  type        = number
  default     = 29
}

variable "lambda_reserved_concurrency" {
  description = "Maximum number of computations at the same time: caps the cost of an abuse. -1: no limit (needed when the account concurrency quota is 10, the default of new accounts)."
  type        = number
  default     = 5
}

variable "computation_response_limit_size" {
  description = "Only one point out of this number is sent to the browser (lighter responses)."
  type        = number
  default     = 3
}

variable "log_retention_days" {
  description = "Retention of the API logs."
  type        = number
  default     = 14
}

variable "price_class" {
  description = "CloudFront price class: PriceClass_100 (Europe, North America) is the cheapest."
  type        = string
  default     = "PriceClass_100"
}

variable "domain_names" {
  description = "Custom domain names of the site (optional). Requires acm_certificate_arn."
  type        = list(string)
  default     = []
}

variable "acm_certificate_arn" {
  description = "ACM certificate of the custom domain names, in us-east-1 (optional)."
  type        = string
  default     = ""
}

variable "enable_waf" {
  description = "AWS WAF in front of CloudFront: rate limit per IP and AWS managed rules. About 7 USD per month: disabled by default, the reserved concurrency and the budget alert already cap the cost."
  type        = bool
  default     = false
}

variable "waf_rate_limit" {
  description = "Maximum number of API requests per IP over 5 minutes (when enable_waf is true)."
  type        = number
  default     = 300
}

variable "budget_alert_email" {
  description = "Email warned when the monthly cost goes over monthly_budget_usd (no budget when empty)."
  type        = string
  default     = ""
}

variable "monthly_budget_usd" {
  description = "Monthly budget of the AWS account, in USD."
  type        = number
  default     = 5
}

variable "force_destroy_bucket" {
  description = "Allow terraform destroy to delete the bucket of the site with its files (test environments)."
  type        = bool
  default     = false
}
