import { VertexAI, GenerativeModel, SchemaType } from "@google-cloud/vertexai";
import { getSecret } from "@/lib/auth/secrets";

// Hardcoded Region as per "Region Locking" directive
const LOCATION = "europe-west1";

let vertexClient: VertexAI | null = null;
let projectId: string | null = null;

// Initialize Vertex AI Client securely
async function getVertexClient() {
    if (vertexClient) return vertexClient;

    // We rely on ADC. Project ID is usually auto-detected by the SDK if environment is set up.
    // However, we can also pass it explicitly if we fetched it.
    // For now, we trust the SDK's auto-detection or fallback to a known ID if secrets provide it.
    vertexClient = new VertexAI({
        project: process.env.GOOGLE_CLOUD_PROJECT || "frame-ai-studio", // Fallback if env missing
        location: LOCATION,
    });

    return vertexClient;
}

export async function getGeminiModel(modelName: string = "gemini-1.5-flash-001", schema?: any): Promise<GenerativeModel> {
    const vertex = await getVertexClient();

    return vertex.getGenerativeModel({
        model: modelName,
        generationConfig: {
            responseMimeType: schema ? "application/json" : "text/plain",
            responseSchema: schema
        }
    });
}

// Helper (mock-ish) for Imagen because Vertex SDK for Node might use a different path 
// or the 'prediction' service directly for Imagen. 
// The @google-cloud/vertexai package focuses on Gemini. 
// For Imagen 2/3, we often use the PredictionServiceClient or REST.
// WE WILL USE REST via fetch for Imagen to ensure simple "europe-west1" targeting if SDK lacks typed support yet.
export async function generateImagen(prompt: string): Promise<string> {
    const project = process.env.GOOGLE_CLOUD_PROJECT || "frame-ai-studio";
    // Using Imagen 2 (imagegeneration@006)
    const endpoint = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${project}/locations/${LOCATION}/publishers/google/models/imagegeneration@006:predict`;

    // We need an access token for REST.
    // In a real server context with ADC, we'd use `google-auth-library`.
    const { GoogleAuth } = await import("google-auth-library");
    const auth = new GoogleAuth({
        scopes: "https://www.googleapis.com/auth/cloud-platform"
    });
    const client = await auth.getClient();
    const token = await client.getAccessToken();

    const response = await fetch(endpoint, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token.token}`,
            "Content-Type": "application/json; charset=utf-8"
        },
        body: JSON.stringify({
            instances: [{ prompt: prompt }],
            parameters: {
                sampleCount: 1,
                aspectRatio: "3:4",
                // "storageUri": "gs://..." // If we used GCS output
            }
        })
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Imagen API Error: ${response.status} ${response.statusText} - ${errText}`);
    }

    const data = await response.json();

    // Check for base64 output
    if (data.predictions && data.predictions[0]?.bytesBase64Encoded) {
        return `data:image/png;base64,${data.predictions[0].bytesBase64Encoded}`;
    }

    throw new Error("No image data in Imagen response");
}
