# ECS Task Execution Role - permite que ECS faça pull de imagem e envie logs
resource "aws_iam_role" "ecs_task_execution_role" {
  name = "ecs-task-execution-role-ingestion-${var.environment}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "ecs-tasks.amazonaws.com"
        }
      }
    ]
  })

  tags = {
    Environment = var.environment
  }
}

# Policy para acessar ECR
resource "aws_iam_role_policy_attachment" "ecs_task_execution_role_ecr" {
  role       = aws_iam_role.ecs_task_execution_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryReadOnly"
}

# Policy para enviar logs para CloudWatch
resource "aws_iam_role_policy_attachment" "ecs_task_execution_role_logs" {
  role       = aws_iam_role.ecs_task_execution_role.name
  policy_arn = "arn:aws:iam::aws:policy/CloudWatchLogsFullAccess"
}

# ECS Task Role - role que a aplicação usa para acessar recursos AWS
resource "aws_iam_role" "ecs_task_role" {
  name = "ecs-task-role-ingestion-${var.environment}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "ecs-tasks.amazonaws.com"
        }
      }
    ]
  })

  tags = {
    Environment = var.environment
  }
}

# Policy para ler SSM Parameter Store
resource "aws_iam_role_policy" "ecs_task_role_ssm" {
  name   = "ecs-task-role-ssm-policy-ingestion-${var.environment}"
  role   = aws_iam_role.ecs_task_role.id
  policy = file("${path.module}/policies/ssm-policy.json")
}

# Policy para ler e escrever no SQS
resource "aws_iam_role_policy" "ecs_task_role_sqs" {
  name   = "ecs-task-role-sqs-policy-ingestion-${var.environment}"
  role   = aws_iam_role.ecs_task_role.id
  policy = file("${path.module}/policies/sqs-policy.json")
}

# Policy para Athena, Glue e S3 (queries)
resource "aws_iam_role_policy" "ecs_task_role_athena" {
  name   = "ecs-task-role-athena-policy-ingestion-${var.environment}"
  role   = aws_iam_role.ecs_task_role.id
  policy = file("${path.module}/policies/athena-policy.json")
}

# Policy para publicar no SNS
resource "aws_iam_role_policy" "ecs_task_role_sns" {
  name   = "ecs-task-role-sns-policy-ingestion-${var.environment}"
  role   = aws_iam_role.ecs_task_role.id
  policy = file("${path.module}/policies/sns-policy.json")
}

# Outputs
output "ecs_task_execution_role_arn" {
  description = "ARN of the ECS task execution role"
  value       = aws_iam_role.ecs_task_execution_role.arn
}

output "ecs_task_role_arn" {
  description = "ARN of the ECS task role"
  value       = aws_iam_role.ecs_task_role.arn
}
