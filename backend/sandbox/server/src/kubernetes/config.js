import * as K8sApi from '@kubernetes/client-node';

const kc = new K8sApi.KubeConfig(); // Load the kubeconfig from the default location (usually ~/.kube/config)
// kc.loadFromDefault();

try {
    kc.loadFromDefault();
} catch (err) {
    console.error('Failed to load Kubernetes config:', err.message);
}

export const k8sCoreV1Api = kc.makeApiClient(K8sApi.CoreV1Api);

/** The client throws ApiException with a numeric .code. Deleting something that is already gone is fine. */
export const isNotFound = (err) => err?.code === 404 || err?.statusCode === 404 || err?.response?.status === 404;