## Deploying the image on Kubernetes

Enable nginx ingress controller kubernetes

```
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/cloud/deploy.yaml
```

Check if nginx ingress controller is running, check the IP address, check the logs

```
kubectl get pods -n ingress-nginx
kubectl get svc -n ingress-nginx
```

Create namespace

```
kubectl create namespace dataspace
```

install cert-manager for https protocol

```
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.17.0/cert-manager.yaml

kubectl apply -f clusterissuer.yaml
kubectl apply -f cert-request.yaml
```

Start the ingress service, and check if it's running correctly

```
kubectl apply -f ingress-service.yaml
kubectl get ingress
kubectl logs -n ingress-nginx -l app.kubernetes.io/name=ingress-nginx
```

In case there's an error related with WebhookAdmission, delete the admission resource

```
kubectl delete -A ValidatingWebhookConfiguration ingress-nginx-admission
```

Start the marketplace application

```
kubectl apply -f marketplace-deployment.yaml
```

<!---

For testing ingress service locally, /etc/hosts file should be modified.
On windows running WSL, /Windows/System32/drivers/etc/hosts should be modified

```
127.0.0.1 example.test
::1 example.test localhost
```


Test if marketplace is running locally
```
k port-forward service/marketplace-service 8000:80 -n dataspace
```

-->
