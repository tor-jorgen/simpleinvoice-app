#!/bin/bash

IMAGE=simpleinvoice-app-trivy:latest

docker build -t "$IMAGE" --pull --no-cache .

docker run \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v .:/mount -w /mount  \
  -v trivy-cache:/root/.cache/ \
  --pull=always \
  --entrypoint sh aquasec/trivy \
  -c "trivy --severity HIGH,CRITICAL image --ignore-unfixed $IMAGE && \
    trivy fs --severity HIGH,CRITICAL . && \
    trivy --severity HIGH,CRITICAL config ."
