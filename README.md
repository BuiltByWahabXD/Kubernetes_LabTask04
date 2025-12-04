# Kubernetes Lab DevOps Project

A complete DevOps lab project demonstrating Docker containerization and Kubernetes deployment with a simple Node.js application.

## Project Structure

```
root/
  app.js
  package.json
  Dockerfile
  README.md
  k8s/
    deployment.yaml
    service.yaml
  .github/
    workflows/
      ci.yml
  .gitignore
```

## Prerequisites

- Docker Desktop (with Kubernetes enabled) OR Minikube
- Node.js 18+ (for local development)
- kubectl CLI

---

## 🚀 Quick Start

### 1. Local Docker Build

Build the Docker image:

```bash
docker build -t kube-lab-app:v1 .
```

Run the container locally:

```bash
docker run -p 8080:8080 kube-lab-app:v1
```

Test: Open http://localhost:8080 in your browser.

---

### 2. Enable Kubernetes

**Docker Desktop:**
- Go to Settings → Kubernetes → Enable Kubernetes
- Wait for Kubernetes to start

**Minikube:**
```bash
minikube start
```

---

### 3. Load Image into Kubernetes

**Docker Desktop:** Image is already available (skip this step)

**Minikube:**
```bash
minikube image load kube-lab-app:v1
```

---

### 4. Apply Kubernetes Manifests

Deploy the application:

```bash
kubectl apply -f k8s/
```

Check deployment status:

```bash
kubectl get pods
kubectl get svc
```

Wait until pods show `STATUS: Running`

---

### 5. Access the Application

**Docker Desktop:**
```
http://localhost:30080
```

**Minikube:**
```bash
minikube service kube-lab-service
```

You should see: **"Hello from Kubernetes!"**

---

## 🔧 Debugging Commands

View pod logs:
```bash
kubectl logs <pod-name>
```

Describe pod details:
```bash
kubectl describe pod <pod-name>
```

View cluster events:
```bash
kubectl get events
```

Get all resources:
```bash
kubectl get all
```

---

## 🎯 Kubernetes Challenges

### Challenge 1: Scaling

Scale the deployment to 5 replicas:
```bash
kubectl scale deployment kube-lab-deployment --replicas=5
```

Verify:
```bash
kubectl get pods
```

Scale back to 2:
```bash
kubectl scale deployment kube-lab-deployment --replicas=2
```

---

### Challenge 2: Rolling Updates

Update the app version by editing `app.js` to return a different message:
```javascript
res.end('Hello from Kubernetes v2!\n');
```

Rebuild the image:
```bash
docker build -t kube-lab-app:v2 .
```

Load image (Minikube only):
```bash
minikube image load kube-lab-app:v2
```

Update deployment image:
```bash
kubectl set image deployment/kube-lab-deployment kube-lab-app=kube-lab-app:v2
```

Watch the rollout:
```bash
kubectl rollout status deployment/kube-lab-deployment
```

Rollback if needed:
```bash
kubectl rollout undo deployment/kube-lab-deployment
```

---

### Challenge 3: LoadBalancer Service (Minikube)

Change service type to LoadBalancer:

Edit `k8s/service.yaml`:
```yaml
spec:
  type: LoadBalancer
```

Apply changes:
```bash
kubectl apply -f k8s/service.yaml
```

Access via LoadBalancer (Minikube):
```bash
minikube tunnel
```

Then access: http://localhost:8080

---

### Challenge 4: Resource Limits

Add resource limits to `k8s/deployment.yaml`:

```yaml
spec:
  containers:
  - name: kube-lab-app
    image: kube-lab-app:v1
    ports:
    - containerPort: 8080
    resources:
      requests:
        memory: "64Mi"
        cpu: "250m"
      limits:
        memory: "128Mi"
        cpu: "500m"
```

Apply:
```bash
kubectl apply -f k8s/deployment.yaml
```

Verify:
```bash
kubectl describe deployment kube-lab-deployment
```

---

### Challenge 5: ConfigMap

Create a ConfigMap:
```bash
kubectl create configmap app-config --from-literal=MESSAGE="Hello from ConfigMap!"
```

Update `k8s/deployment.yaml` to use ConfigMap:
```yaml
spec:
  containers:
  - name: kube-lab-app
    image: kube-lab-app:v1
    env:
    - name: MESSAGE
      valueFrom:
        configMapKeyRef:
          name: app-config
          key: MESSAGE
```

Update `app.js` to use environment variable:
```javascript
const message = process.env.MESSAGE || 'Hello from Kubernetes!';
res.end(message + '\n');
```

Rebuild and redeploy:
```bash
docker build -t kube-lab-app:v3 .
minikube image load kube-lab-app:v3  # Minikube only
kubectl set image deployment/kube-lab-deployment kube-lab-app=kube-lab-app:v3
kubectl apply -f k8s/deployment.yaml
```

---

### Challenge 6: Liveness and Readiness Probes

Add probes to `k8s/deployment.yaml`:

```yaml
spec:
  containers:
  - name: kube-lab-app
    image: kube-lab-app:v1
    ports:
    - containerPort: 8080
    livenessProbe:
      httpGet:
        path: /
        port: 8080
      initialDelaySeconds: 10
      periodSeconds: 5
    readinessProbe:
      httpGet:
        path: /
        port: 8080
      initialDelaySeconds: 5
      periodSeconds: 3
```

Apply:
```bash
kubectl apply -f k8s/deployment.yaml
```

Check probe status:
```bash
kubectl describe pod <pod-name>
```

---

### Challenge 7: Self-Healing

Test self-healing by deleting a pod:
```bash
kubectl delete pod <pod-name>
```

Watch Kubernetes automatically create a new pod:
```bash
kubectl get pods -w
```

The deployment controller ensures the desired replica count is maintained.

---

### Challenge 8: Pause and Resume Rollout

Start an update:
```bash
kubectl set image deployment/kube-lab-deployment kube-lab-app=kube-lab-app:v2
```

Immediately pause the rollout:
```bash
kubectl rollout pause deployment/kube-lab-deployment
```

Check status:
```bash
kubectl rollout status deployment/kube-lab-deployment
```

Resume when ready:
```bash
kubectl rollout resume deployment/kube-lab-deployment
```

---

### Challenge 9: Inspect Node Resources

View node information:
```bash
kubectl get nodes
```

Describe node details:
```bash
kubectl describe node <node-name>
```

Check resource usage:
```bash
kubectl top nodes
kubectl top pods
```

*Note: `kubectl top` requires metrics-server to be installed.*

Install metrics-server (Minikube):
```bash
minikube addons enable metrics-server
```

---

### Challenge 10: Delete and Recreate Deployment

Delete the deployment:
```bash
kubectl delete -f k8s/
```

Verify deletion:
```bash
kubectl get all
```

Recreate:
```bash
kubectl apply -f k8s/
```

Verify recreation:
```bash
kubectl get pods
kubectl get svc
```

---

## 📊 CI/CD Pipeline

This project includes a GitHub Actions workflow (`.github/workflows/ci.yml`) that:
- Triggers on push to main/master branch
- Sets up Node.js 18
- Installs dependencies
- Runs tests

---

## 🧹 Cleanup

Remove all Kubernetes resources:
```bash
kubectl delete -f k8s/
```

Stop Minikube (if using):
```bash
minikube stop
minikube delete
```

---

## 📝 Notes

- The `imagePullPolicy: Never` in deployment.yaml tells Kubernetes to use local images only
- NodePort 30080 is in the valid range (30000-32767)
- For production, use proper image registry (Docker Hub, ECR, GCR, etc.)

---

## 🎓 Learning Outcomes

After completing this lab, you will understand:
- Docker containerization
- Kubernetes deployments and services
- Scaling and rolling updates
- Self-healing capabilities
- Resource management
- Health checks and probes
- ConfigMaps for configuration
- Basic CI/CD with GitHub Actions

---

## 🤝 Contributing

Feel free to fork this project and submit pull requests for improvements!

---

## 📄 License

MIT
