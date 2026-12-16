terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.0"
    }
  }

  # État dans S3, une clé par environnement, verrou par fichier S3 (sans table DynamoDB) :
  # terraform init -backend-config=env/<environnement>.s3.tfbackend
  backend "s3" {}
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = local.tags
  }
}

# CloudFront n'accepte que des certificats ACM de us-east-1
provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"

  default_tags {
    tags = local.tags
  }
}

# Jeton lu dans CLOUDFLARE_API_TOKEN (infra/.env.local), droit « Zone > DNS > Edit » sur la zone seulement
provider "cloudflare" {}
