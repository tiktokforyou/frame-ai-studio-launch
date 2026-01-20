import { generateAsset } from "@/lib/ai/orchestrator";

// Mock User ID
const TEST_USER = "test_user_director";

async function runDirectorTest() {
    console.log("--- TEST 1: SUCCESS PATH ---");
    const generatorSuccess = generateAsset({
        userId: TEST_USER,
        prompt: "A beautiful futuristic city with neon lights"
    });

    for await (const status of generatorSuccess) {
        const msg = "message" in status ? status.message : "Done";
        console.log(`[Success Flow] Stage: ${status.stage} | Message: ${msg}`);
        if (status.stage === 'success') {
            console.log("FINAL URL:", status.url);
            console.log("SCORE:", status.score);
        }
    }

    console.log("\n--- TEST 2: FAILURE PATH (DISTORTION) ---");
    // Trigger sabotage logic
    const generatorFail = generateAsset({
        userId: TEST_USER,
        prompt: "make it fail and look bad"
    });

    for await (const status of generatorFail) {
        const msg = "message" in status ? status.message : "Done";
        console.log(`[Fail Flow] Stage: ${status.stage} | Message: ${msg}`);
    }
}

// To run this:
// npx tsx scripts/test-director.ts
// Note: This requires the Firebase Admin SDK to be able to initialize (ADC).
// If no creds are present, it might error at the 'deductCredits' step, 
// but we should see the stages yield before that.

runDirectorTest().catch(console.error);
