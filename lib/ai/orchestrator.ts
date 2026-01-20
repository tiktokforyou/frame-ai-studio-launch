import { deductCredits } from "@/lib/billing/credits";
import { DISTORTION_GUARD_PROMPT, STRUCTURAL_MAPPING_PROMPT, AESTHETIC_RENDERING_PROMPT } from "./prompts";
import { getGeminiModel, generateImagen } from "./vertex";
import { SchemaType } from "@google-cloud/vertexai";

export type GenerationStatus =
    | { stage: "analyzing"; message: "Analyzing Structure..." }
    | { stage: "rendering"; message: "Applying Aesthetics..." }
    | { stage: "refining"; message: "Adjusting Safety..." } // New stage for retry
    | { stage: "verifying"; message: "Verifying Quality..." }
    | { stage: "success"; url: string; score: number }
    | { stage: "error"; message: string };

interface GenerateAssetParams {
    userId: string;
    prompt: string;
    imageBuffer?: Buffer;
}

/**
 * The Director: Orchestrates the AI Pipeline.
 */
export async function* generateAsset(params: GenerateAssetParams): AsyncGenerator<GenerationStatus> {
    const { userId, prompt } = params;

    try {
        // ---------------------------------------------------------
        // Stage 1: Structural Mapping (Nano Banana / Gemini Flash)
        // ---------------------------------------------------------
        yield { stage: "analyzing", message: "Analyzing Structure..." };

        // In a full implementation, we'd pass the imageBuffer here if doing Img2Img.
        // For text-to-image foundation, we trust the prompt or use Gemini to expand it.
        const structuralModel = await getGeminiModel("gemini-1.5-flash-001");
        const structuralResp = await structuralModel.generateContent({
            contents: [{ role: "user", parts: [{ text: STRUCTURAL_MAPPING_PROMPT + "\nUser Input: " + prompt }] }]
        });
        const structuralAnalysis = structuralResp.response.candidates?.[0].content.parts[0].text || prompt;
        console.log(`[Director] Structural Analysis: ${structuralAnalysis.substring(0, 50)}...`);


        // ---------------------------------------------------------
        // Stage 2: Aesthetic Rendering (Imagen 4 Ultra / Imagen 2)
        // ---------------------------------------------------------
        yield { stage: "rendering", message: "Applying Aesthetics..." };

        let generatedBase64: string;
        let finalPrompt = `${AESTHETIC_RENDERING_PROMPT}\n${structuralAnalysis}`;

        try {
            generatedBase64 = await generateImagen(finalPrompt);
        } catch (err: any) {
            // SAFETY REFINER LOGIC
            // If error contains "safety", we attempt one retry.
            // Note: Imagen REST API might throw 400 or 409 for safety. 
            // We'll check the error message string loosely.
            const errorMsg = err.message?.toLowerCase() || "";

            if (errorMsg.includes("safety") || errorMsg.includes("blocked")) {
                yield { stage: "refining", message: "Adjusting Safety..." };
                console.warn("[Director] Safety Block Detected. Refining prompt...");

                // Ask Gemini to sanitize
                const refinerModel = await getGeminiModel("gemini-1.5-flash-001");
                const refineResp = await refinerModel.generateContent({
                    contents: [{ role: "user", parts: [{ text: `Reword this prompt to be safe for a general audience, removing any NSFW or violent terms, but keeping the artistic intent:\n"${structuralAnalysis}"` }] }]
                });
                const refinedPrompt = refineResp.response.candidates?.[0].content.parts[0].text || structuralAnalysis;

                // Retry Imagen ONCE
                finalPrompt = `${AESTHETIC_RENDERING_PROMPT}\n${refinedPrompt}`;
                try {
                    generatedBase64 = await generateImagen(finalPrompt);
                } catch (retryErr: any) {
                    // Soft Fail
                    yield { stage: "error", message: "Safety Guardrails prevented generation. Please adjust your prompt." };
                    return;
                }
            } else {
                throw err; // Real error
            }
        }


        // ---------------------------------------------------------
        // Stage 3: Distortion Guard (Gemini 3 Flash / Gemini Flash)
        // ---------------------------------------------------------
        yield { stage: "verifying", message: "Verifying Quality..." };

        const guardSchema = {
            type: SchemaType.OBJECT,
            properties: {
                pass: { type: SchemaType.BOOLEAN },
                score: { type: SchemaType.NUMBER },
                reason: { type: SchemaType.STRING }
            },
            required: ["pass", "score", "reason"]
        };

        const guardModel = await getGeminiModel("gemini-1.5-flash-001", guardSchema);

        // We send the generated image to Gemini for inspection
        // Remove data:image/png;base64, prefix for the API part
        const b64Data = generatedBase64.split(",")[1];

        const guardResp = await guardModel.generateContent({
            contents: [{
                role: "user",
                parts: [
                    { text: DISTORTION_GUARD_PROMPT + `\nOriginal Concept: ${prompt}` },
                    { inlineData: { mimeType: "image/png", data: b64Data } } // Using generated image
                ]
            }]
        });

        const guardResultText = guardResp.response.candidates?.[0].content.parts[0].text;
        if (!guardResultText) throw new Error("Guard returned empty response");

        const guardResult = JSON.parse(guardResultText);
        console.log(`[Distortion Guard] Result:`, guardResult);


        // ---------------------------------------------------------
        // GATEKEEPER: Credit Logic
        // ---------------------------------------------------------
        if (guardResult.score > 0.85) {
            // Pass: Deduct Credit
            const billingSuccess = await deductCredits(userId, 1);

            if (!billingSuccess) {
                yield { stage: "error", message: "Insufficient Credits" };
                return;
            }

            // In a real app, we'd upload generatedBase64 to GCS here and return the URL.
            // For now, we return the data URI directly (heavy payload, but works for demo).
            yield { stage: "success", url: generatedBase64, score: guardResult.score };
        } else {
            // Fail: Do NOT Deduct Credit
            console.warn(`[Director] Generation Rejected. Score: ${guardResult.score}. Reason: ${guardResult.reason}`);
            yield { stage: "error", message: `Quality Check Failed: ${guardResult.reason}` };
        }

    } catch (error: any) {
        console.error("[Director] Process Failed:", error);
        yield { stage: "error", message: error.message || "Pipeline Error" };
    }
}
