terraform {
  backend "s3" {
    bucket         = "publya-terraform-state-010342760169"
    key            = "publya-ingestion/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "publya-terraform-lock"
    encrypt        = true
  }
}
