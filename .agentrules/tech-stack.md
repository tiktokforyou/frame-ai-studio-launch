# Frame AI Studio - Technical Stack

## UI & Design System
- **Framework:** Next.js 16 (App Router)
- **Design Tokens:** - Innovation Blue: #07B9CE (Clarity/Actions)
  - Dynamic Blue: #3969E7 (Primary CTAs)
  - Creative Purple: #7D2AE7 (Premium Features)
  - Radius: 12px (Containers), 8px (Buttons)

## Backend & Security
- **Auth:** Firebase Auth (Phone + Google)
- **Database:** Firestore (Atomic Transactions)
- **Secrets Management:** **Google Secret Manager (GSM)** - *Paystack:* Access via GSM Volume Mount.
  - *Gemini:* Access via GSM Environment Variable Reference.
- **Compute:** Cloud Run Functions (Node.js 22)

## AI Orchestration
- **Logic:** Gemini 3 Pro
- **Structure:** Nano Banana Pro
- **Aesthetics:** Imagen 4 Ultra
- **QC:** Gemini 3 Flash (Distortion Guard)