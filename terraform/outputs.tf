output "task_definition_arn" {
  description = "ECS Task Definition ARN"
  value       = aws_ecs_task_definition.app.arn
}

output "service_name" {
  description = "ECS Service name"
  value       = aws_ecs_service.app.name
}

output "service_cluster" {
  description = "ECS Service cluster"
  value       = aws_ecs_service.app.cluster
}

output "log_group_name" {
  description = "CloudWatch Log Group name"
  value       = aws_cloudwatch_log_group.ecs.name
}

output "service_arn" {
  description = "ECS Service ARN"
  value       = aws_ecs_service.app.id
}
