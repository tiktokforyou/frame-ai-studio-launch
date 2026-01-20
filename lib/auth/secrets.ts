import { SecretManagerServiceClient } from "@google-cloud/secret-manager";

// Initialize client securely - relies on ADC (Application Default Credentials)
const client = new SecretManagerServiceClient();

/**
 * Fetches a secret version from Google Secret Manager.
 * @param name The name of the secret (e.g., 'PAYSTACK_SECRET')
 * @returns The secret value string
 * @throws Error if the secret is found in process.env (security constraint)
 */
export async function getSecret(name: string): Promise<string> {
    // Constraint Check: Fail if key is in environment variables
    if (process.env[name]) {
        throw new Error(
            `SECURITY VIOLATION: Secret '${name}' found in environment variables. Secrets must be fetched from Secret Manager at runtime.`
        );
    }

    // Resolve project ID from the client's configuration
    const projectId = await client.getProjectId();

    // Construct the resource name for the latest version
    const versionName = `projects/${projectId}/secrets/${name}/versions/latest`;

    try {
        const [version] = await client.accessSecretVersion({
            name: versionName,
        });

        const payload = version.payload?.data?.toString();

        if (!payload) {
            throw new Error(`Secret '${name}' payload is empty.`);
        }

        return payload;
    } catch (error) {
        console.error(`Failed to fetch secret '${name}':`, error);
        throw new Error(`Critical Security Failure: Could not fetch secret '${name}'.`);
    }
}
