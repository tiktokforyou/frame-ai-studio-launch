# Frame AI Studio - Workflow Guidelines

## Development Rules
1. **Logic Isolation:** All AI prompts must be stored in `/lib/ai/prompts.ts`. This file serves as the bridge to Google Sheets for non-technical updates.
2. **Component First:** New UI elements must be modular and placed in `/components/ui` using the Stitch visual tokens.
3. **Credit Guard:** All credit deductions must occur via `atomic-transactions` in Firestore to prevent race conditions.
4. **Resilience Protocol:** Any file upload component must use the **TUS Protocol** to ensure resume-ability on spotty mobile networks.

## Implementation Protocol
- **Step 1:** Create spec and plan.
- **Step 2:** Write failing integration test for the credit deduction logic.
- **Step 3:** Implement the feature.
- **Step 4:** Manual verification via Antigravity browser recording.
