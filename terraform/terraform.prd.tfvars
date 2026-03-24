# Terraform Variables for publya-ingestion - PRODUCTION

# ===== Load Balancer e Listener (de publya-infra/environments/prd) =====
load_balancer_arn = "arn:aws:elasticloadbalancing:us-east-1:010342760169:loadbalancer/app/publya-alb-prd/cfd0221c66eff88b"
listener_arn      = "arn:aws:elasticloadbalancing:us-east-1:010342760169:listener/app/publya-alb-prd/cfd0221c66eff88b/d200b2ab9390d7a8"

# ===== App Path Prefix =====
app_path_prefix = "/ingestion"

# ===== Environment =====
environment  = "prd"
aws_region   = "us-east-1"

# ===== ECS Cluster (de publya-infra/environments/prd) =====
cluster_name = "publya-cluster-ecs-prd"

# ===== App Config =====
task_family     = "ingestion"
service_name    = "ingestion"
container_name  = "ingestion"
container_port  = 3000

# ===== ECR =====
ecr_repository = "publya/ingestion"
image_tag      = "latest"

# ===== VPC e Network (de publya-infra/environments/prd) =====
vpc_id = "vpc-0597b90128434afac"
subnet_ids = [
  "subnet-0eab308e7e4d88bd7",
  "subnet-0bc4f6094e401c116"
]
security_group_ids = [
  "sg-065df4a3c43df7537"
]

# ===== CloudWatch Logs =====
log_group_name     = "/ecs/ingestion-prd"
log_retention_days = 7

# ===== ECS Task Config =====
cpu           = "512"
memory        = "1024"
desired_count = 2
