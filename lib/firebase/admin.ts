import { initializeApp, getApps, applicationDefault, App } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";

let app: App;
let db: Firestore;

// Initialize Firebase Admin with ADC
if (!getApps().length) {
    app = initializeApp({
        credential: applicationDefault(),
    });
} else {
    app = getApps()[0];
}

db = getFirestore(app);

export { app, db };
