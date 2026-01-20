import { db } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";

interface PaymentMetadata {
    userId: string;
    email: string;
    amount_paid_ngn: number;
}

/**
 * Atomically adds credits to a user's account and records the transaction.
 * @param reference Paystack transaction reference (unique ID)
 * @param metadata Payment metadata including userId and amount
 */
export async function fulfillTransaction(reference: string, metadata: PaymentMetadata) {
    const { userId, amount_paid_ngn } = metadata;

    if (!userId) {
        throw new Error(`Fulfillment Failed: Missing userId for reference ${reference}`);
    }

    const userRef = db.collection("users").doc(userId);
    const transactionRef = userRef.collection("transactions").doc(reference);

    try {
        await db.runTransaction(async (t) => {
            // 1. Idempotency Check: "Placeholder First"
            // Try to read the transaction doc. If it exists, we abort.
            const doc = await t.get(transactionRef);

            if (doc.exists) {
                console.log(`Idempotency Guard: Transaction ${reference} already processed.`);
                return;
            }

            // 2. Calculate Credits
            // Rate: 292.50 NGN per credit
            const creditAmount = Math.floor(amount_paid_ngn / 292.50);

            // 3. Atomically Update
            // Add credits to user wallet
            t.set(userRef, {
                credits: FieldValue.increment(creditAmount),
                last_payment: FieldValue.serverTimestamp()
            }, { merge: true });

            // Create transaction record
            t.set(transactionRef, {
                reference: reference,
                amount_ngn: amount_paid_ngn,
                credits_added: creditAmount,
                timestamp: FieldValue.serverTimestamp(),
                provider: "paystack",
                status: "success"
            });
        });

        console.log(`Fulfillment Success: Added ${Math.floor(amount_paid_ngn / 292.50)} credits to ${userId}.`);

    } catch (error) {
        console.error(`Fulfillment Error for ${reference}:`, error);
        throw error; // Rethrow to ensure webhook handler knows it failed (Trigger Paystack retry)
    }
}
