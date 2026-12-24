#!/bin/bash

# Move to the backend project directory
cd "$(dirname "$0")"

# Load environment variables from .env
set -a
source .env
set +a

# Start Spring Boot
SPRING_PROFILES_ACTIVE=dev ./mvnw spring-boot:run
