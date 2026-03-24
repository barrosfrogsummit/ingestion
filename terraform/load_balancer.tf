variable "listener_arn" {
  description = "ARN of the HTTP:80 listener from publya-infra"
  type        = string
}

variable "load_balancer_arn" {
  description = "ARN of the existing load balancer (for output only)"
  type        = string
}

# Target Group para a aplicação
resource "aws_lb_target_group" "app" {
  name        = "tg-${var.task_family}-${var.environment}"
  port        = var.container_port
  protocol    = "HTTP"
  vpc_id      = var.vpc_id
  target_type = "ip"

  health_check {
    healthy_threshold   = 3
    unhealthy_threshold = 2
    timeout             = 10
    interval            = 40
    path                = "${var.app_path_prefix}/app"
    matcher             = "200"
    port                = "traffic-port"
    protocol            = "HTTP"
  }

  tags = {
    Name        = "tg-${var.task_family}-${var.environment}"
    Environment = var.environment
  }
}

# Listener rule para rotear tráfego desta aplicação
# O listener HTTP:80 é criado em publya-infra (compartilhado)
resource "aws_lb_listener_rule" "app" {
  listener_arn = var.listener_arn
  priority     = 20  # dashboard-backend usa priority 10

  action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.app.arn
  }

  condition {
    path_pattern {
      values = ["${var.app_path_prefix}", "${var.app_path_prefix}/*"]
    }
  }

  tags = {
    Environment = var.environment
  }
}

output "target_group_arn" {
  description = "ARN of the target group"
  value       = aws_lb_target_group.app.arn
}

output "load_balancer_dns" {
  description = "DNS name of the load balancer"
  value       = "Load balancer DNS: check publya-infra outputs"
}
