# Terraform Variables for publya-ingestion - DEV

# ===== Load Balancer e Listener (de publya-infra) =====
load_balancer_arn = "arn:aws:elasticloadbalancing:us-east-1:010342760169:loadbalancer/app/publya-alb-dev/19ce482ef9e95111"
listener_arn      = "arn:aws:elasticloadbalancing:us-east-1:010342760169:listener/app/publya-alb-dev/19ce482ef9e95111/920b726dff4b4a5b"

# ===== App Path Prefix =====
app_path_prefix = "/ingestion"

# ===== Environment =====
environment  = "dev"
aws_region   = "us-east-1"

# ===== ECS Cluster (de publya-infra) =====
cluster_name = "publya-cluster-ecs-dev"

# ===== App Config =====
task_family     = "ingestion"
service_name    = "ingestion"
container_name  = "ingestion"
container_port  = 3000

# ===== ECR =====
ecr_repository = "publya/ingestion"
image_tag      = "latest"

# ===== VPC e Network (de publya-infra) =====
vpc_id = "vpc-0a77e833b2a6ca13a"
subnet_ids = [
  "subnet-00ec5fa884ce6bdd9",
  "subnet-08cafcd93f83942f1"
]
security_group_ids = [
  "sg-0b138c415d7285dc4"
]

# ===== CloudWatch Logs =====
log_group_name     = "/ecs/ingestion-dev"
log_retention_days = 7

# ===== ECS Task Config =====
cpu           = "512"
memory        = "1024"
desired_count = 1
