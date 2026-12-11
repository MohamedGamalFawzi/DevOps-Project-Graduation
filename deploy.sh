#!/bin/sh
# usage: sh deploy.sh <dockerhub-user> <tag>
set -eu
[ $# -eq 2 ] || { echo "usage: sh deploy.sh <dockerhub-user> <tag>"; exit 1; }
for f in k8s/*.yaml; do
  sed -e "s|__BACKEND_IMAGE__|$1/devops-backend:$2|" -e "s|__FRONTEND_IMAGE__|$1/devops-frontend:$2|" "$f"
  echo "---"
done | kubectl apply -f -
kubectl -n devops rollout status deployment/backend --timeout=180s
kubectl -n devops rollout status deployment/frontend --timeout=180s
