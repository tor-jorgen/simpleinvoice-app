#!/bin/bash

IMAGE=simpleinvoice-app-trivy:latest

docker build -t $IMAGE --no-cache .

# Scan image
trivy image --severity HIGH,CRITICAL $IMAGE

# Check Dockerfile
trivy --severity HIGH,CRITICAL config .
