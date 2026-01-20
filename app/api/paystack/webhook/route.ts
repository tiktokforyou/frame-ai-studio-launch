import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getSecret } from "@/lib/auth/secrets";
import { fulfillTransaction } from "@/lib/billing/fulfillment";

export async function POST(req: NextRequest) {
    try {
        // 1. Fetch Secret securely (never hardcoded)
        const secret = await getSecret("PAYSTACK_SECRET");

        // 2. Get Raw Body (Required for HMAC)
        const text = await req.text();

        // 3. Verify Signature (HMAC SHA512)
        const signature = req.headers.get("x-paystack-signature");
        if (!signature) {
            return NextResponse.json({ error: "Missing signature" }, { status: 401 });
        }

        const hash = crypto
            .createHmac("sha512", secret)
            .update(text)
            .digest("hex");

        if (hash !== signature) {
            console.error("Webhook Error: Signature Mismatch");
            return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
        }

        // 4. Parse Event
        const event = JSON.parse(text);

        // 5. Handle 'charge.success'
        if (event.event === "charge.success") {
            const { reference, amount, metadata } = event.data;

            // Amount comes in Kobos from Paystack (e.g. 10000 = 100 NGN) 
            // BUT standard implementation usually suggests confirming if it's Kobo or NGN.
            // Paystack sends amount in Kobo.
            const amountInNaira = amount / 100;

            console.log(`Webhook: Processing ${reference} for ₦${amountInNaira}`);

            await fulfillTransaction(reference, {
                userId: metadata?.userId || metadata?.custom_fields?.find((f: any) => f.variable_name === "userId")?.value,
                email: event.data.customer.email,
                amount_paid_ngn: amountInNaira
            });
        }

        return NextResponse.json({ status: "processed" });
    } catch (error) {
        console.error("Webhook Handler Failed:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
