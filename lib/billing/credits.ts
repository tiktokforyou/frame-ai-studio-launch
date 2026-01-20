import { db } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";

/**
 * Atomically attempts to deduct credits from a user.
 * @param userId The user's ID
 * @param amount Number of credits to deduct (default 1)
 * @returns boolean True if successful, False if insufficient funds or error
 */
export async function deductCredits(userId: string, amount: number = 1): Promise<boolean> {
    const userRef = db.collection("users").doc(userId);

    try {
        return await db.runTransaction(async (t) => {
            const doc = await t.get(userRef);

            if (!doc.exists) {
                throw new Error("User not found");
            }

            const userData = doc.data();
            const currentCredits = userData?.credits || 0;

            if (currentCredits < amount) {
                console.warn(`Insufficient credits for user ${userId}. Required: ${amount}, Available: ${currentCredits}`);
                return false;
            }

            t.update(userRef, {
                credits: FieldValue.increment(-amount)
            });

            return true;
        });
    } catch (error) {
        console.error(`Credit Deduction Failed for ${userId}:`, error);
        return false;
    }
}
