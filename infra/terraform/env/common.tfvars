# Valeurs communes aux trois environnements (non secrètes) :
# terraform plan -var-file=env/common.tfvars -var-file=env/<environnement>.tfvars
cloudflare_zone_id  = "CHANGE-ME"                            # zone open-sky.fr, page « Overview » de Cloudflare
circleci_org_id     = "CHANGE-ME"                            # Organization Settings > Overview
circleci_project_id = "5a3dad23-95dd-4f5b-ab1e-c98ee02066c5" # projet gh/jbgust/meteor
github_repository   = "jbgust/meteor"
