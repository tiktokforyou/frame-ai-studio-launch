import { db } from "@/lib/firebase/admin";

interface PricingConfig {
    usd_base_cost_per_credit: number; // e.g., 0.10
    current_exchange_rate: number;    // e.g., 1500 (NGN/USD)
    ngn_price_per_credit: number;     // e.g., 292.50
}

/**
 * Checks if the current NGN price maintains a 30% profit margin against the USD cost.
 * Margin Formula: Margin = (Price - Cost) / Price
 * 30% Rule: (NGN_Price - (USD_Cost * Exchange_Rate)) / NGN_Price >= 0.30
 */
export async function checkCurrencySafety(): Promise<boolean> {
    try {
        const docRef = db.collection("config").doc("pricing");
        const docSnapshot = await docRef.get();

        if (!docSnapshot.exists) {
            console.warn("CurrencySafety: 'config/pricing' document missing. Skipping margin check.");
            return true; // Fail safe (allow transaction, but warn)
        }

        const config = docSnapshot.data() as PricingConfig;

        // Safety checks for missing fields
        if (!config.usd_base_cost_per_credit || !config.current_exchange_rate || !config.ngn_price_per_credit) {
            console.warn("CurrencySafety: Incomplete pricing config. Skipping margin check.");
            return true;
        }

        const costInNaira = config.usd_base_cost_per_credit * config.current_exchange_rate;
        const priceInNaira = config.ngn_price_per_credit;

        // Calculate Margin
        const margin = (priceInNaira - costInNaira) / priceInNaira;

        // Check against 30% threshold
        if (margin < 0.30) {
            console.error(
                `PROFIT GUARD ALERT: Margin dropped to ${(margin * 100).toFixed(2)}%.`,
                `Required: 30%. cost(₦):${costInNaira}, price(₦):${priceInNaira}`
            );
            // In strict mode, we might throw an error here to block sales.
            // For now, we alert.
            return false;
        }

        return true;
    } catch (error) {
        console.error("CurrencySafety check failed:", error);
        return true; // Fail safe
    }
}
