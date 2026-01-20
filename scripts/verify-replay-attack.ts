import crypto from "crypto";

// MOCK CONSTANTS FOR LOCAL TEST
const MOCK_SECRET = "sk_test_1234567890abcdef";
const URL = "http://localhost:3000/api/paystack/webhook";

async function simulateReplayAttack() {
    const payload = JSON.stringify({
        event: "charge.success",
        data: {
            reference: "ref_" + Date.now(),
            amount: 500000, // 5000 NGN
            metadata: { userId: "test_user_verify" },
            customer: { email: "test@example.com" }
        }
    });

    // generate signature using MOCK_SECRET 
    // NOTE: For this to work against the real API, the API must be using the SAME secret. 
    // Since we implemented `getSecret` to fetch from GSM, we can't easily injection-test this 
    // without mocking `getSecret` or setting the GSM secret to this value.
    // 
    // STRATEGY: We will just verify valid signature generation here. 
    // To actually verify the endpoint, we would need to run the Next.js server and have it configured.

    const signature = crypto
        .createHmac("sha512", MOCK_SECRET)
        .update(payload)
        .digest("hex");

    console.log("--- REPLAY ATTACK SIMULATION ---");
    console.log("PAYLOAD:", payload);
    console.log("SIGNATURE:", signature);
    console.log("Target URL:", URL);

    console.log("\nTo verify manually:");
    console.log(`curl -X POST ${URL} \\`);
    console.log(`  -H "Content-Type: application/json" \\`);
    console.log(`  -H "x-paystack-signature: ${signature}" \\`);
    console.log(`  -d '${payload}'`);
}

simulateReplayAttack();
