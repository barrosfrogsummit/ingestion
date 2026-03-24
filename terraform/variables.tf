variable "aws_region" {
  description = "AWS Region"
  type        = string
  default     = "us-east-1"
}

variable "app_path_prefix" {
  description = "Path prefix for routing (e.g., /ingestion) - shared load balancer will route based on this"
  type        = string
  default     = "/ingestion"
}

variable "environment" {
  description = "Environment (dev, prd)"
  type        = string
}

variable "cluster_name" {
  description = "ECS Cluster name"
  type        = string
}

variable "service_name" {
  description = "ECS Service name"
  type        = string
  default     = "ingestion"
}

variable "task_family" {
  description = "ECS Task Definition family name"
  type        = string
  default     = "ingestion"
}

variable "container_name" {
  description = "Container name"
  type        = string
  default     = "ingestion"
}

variable "container_port" {
  description = "Container port"
  type        = number
  default     = 3000
}

variable "ecr_repository" {
  description = "ECR Repository name"
  type        = string
  default     = "publya/ingestion"
}

variable "image_tag" {
  description = "Docker image tag to deploy"
  type        = string
}

variable "desired_count" {
  description = "Desired number of tasks"
  type        = number
  default     = 1
}

variable "cpu" {
  description = "Task CPU (256, 512, 1024, 2048, 4096)"
  type        = string
  default     = "512"
}

variable "memory" {
  description = "Task memory (512 to 30720)"
  type        = string
  default     = "1024"
}

variable "vpc_id" {
  description = "VPC ID"
  type        = string
}

variable "subnet_ids" {
  description = "Subnet IDs for task placement"
  type        = list(string)
}

variable "security_group_ids" {
  description = "Security Group IDs for task networking"
  type        = list(string)
}

variable "log_group_name" {
  description = "CloudWatch Log Group name"
  type        = string
}

variable "log_retention_days" {
  description = "CloudWatch Log retention in days"
  type        = number
  default     = 7
}
