pipeline {
  agent any
  options {
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '15'))
  }
  environment {
    TAG = "v1.0.${env.BUILD_NUMBER}"
  }
  stages {
    stage('Test') {
      steps {
        sh 'docker build --target test backend'
      }
    }
    stage('Build & Push') {
      steps {
        withCredentials([
          usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DH_USER', passwordVariable: 'DH_PASS')
        ]) {
          sh '''
            set -e
            docker build -t "$DH_USER/devops-backend:$TAG" backend
            docker build -t "$DH_USER/devops-frontend:$TAG" frontend
            echo "$DH_PASS" | docker login -u "$DH_USER" --password-stdin
            docker push "$DH_USER/devops-backend:$TAG"
            docker push "$DH_USER/devops-frontend:$TAG"
          '''
        }
      }
    }
    stage('Deploy to k3d') {
      steps {
        withCredentials([
          file(credentialsId: 'kubeconfig', variable: 'KUBECONFIG')
        ]) {
          sh '''
            set -e
            sh deploy.sh "$DH_USER" "$TAG"
          '''
        }
      }
    }
  }
  post {
    always {
      sh 'docker logout || true'
    }
    failure {
      echo "Pipeline failed at build ${env.BUILD_NUMBER} (tag: ${TAG})"
    }
  }
}
