import { NextRequest, NextResponse } from "next/server";
import { generateAsset } from "@/lib/ai/orchestrator";

// Force dynamic to allow streaming
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
    try {
        const { userId, prompt } = await req.json();

        if (!userId || !prompt) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Create a ReadableStream to stream the generator output
        const stream = new ReadableStream({
            async start(controller) {
                const encoder = new TextEncoder();

                try {
                    const generator = generateAsset({ userId, prompt });

                    for await (const status of generator) {
                        // Stream each status as a JSON chunk separated by a newline
                        const chunk = JSON.stringify(status) + "\n";
                        controller.enqueue(encoder.encode(chunk));
                    }
                } catch (err) {
                    console.error("Streaming Error:", err);
                    const errorChunk = JSON.stringify({ stage: "error", message: "Stream failed" }) + "\n";
                    controller.enqueue(encoder.encode(errorChunk));
                } finally {
                    controller.close();
                }
            },
        });

        return new NextResponse(stream, {
            headers: {
                "Content-Type": "application/x-ndjson",
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
            },
        });
    } catch (error) {
        console.error("API Route Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
