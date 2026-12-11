# DevOps project: release checklist
nginx frontend -> Node/Express API -> PostgreSQL, shipped by Jenkins to Docker Hub and Minikube.

## Run locally
    docker compose up --build        # http://localhost:3000

## Kubernetes
    minikube start --driver=docker --kubernetes-version=v1.34.0
    minikube addons enable metrics-server
    kubectl apply -f k8s/00-namespace.yaml
    kubectl -n devops create secret generic db-secret --from-literal=POSTGRES_PASSWORD='ChangeMe123'
    sh deploy.sh <dockerhub-user> <tag>
    minikube service frontend -n devops

## Jenkins (Git Bash on Windows)
    docker build -t my-jenkins jenkins
    MSYS_NO_PATHCONV=1 docker run -d --name jenkins --user root --network minikube -p 8080:8080 \
      -v jenkins_home:/var/jenkins_home -v /var/run/docker.sock:/var/run/docker.sock my-jenkins
    kubectl config view --minify --flatten > kubeconfig-jenkins
    # edit the server: line to https://minikube:8443

Jenkins credentials: `dockerhub` (username + access token), `kubeconfig` (secret file).
`--user root` and the Docker socket are for a local lab only.
