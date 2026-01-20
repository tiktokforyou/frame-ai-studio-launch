# Frame AI Studio: System Specification & Agent Guidelines

## 1. Project Context
Frame AI Studio is a professional product photography SaaS. It uses a multi-model pipeline to replace product backgrounds while maintaining 100% brand integrity and text clarity.

## 2. Technical Stack (Google Ecosystem)
- **Framework:** Next.js 16 (App Router)
- **Backend:** Firebase (Auth, Firestore, Storage) & Cloud Run Functions
- **AI Engine:** Gemini 3 Pro (Vision/Logic), Nano Banana Pro (Structure), Imagen 4 Ultra (Aesthetics)
- **Styling:** Tailwind CSS (Canva Brand Palette)

## 3. The Design System (Source: Google Stitch)
- **Innovation Blue:** #07B9CE (Clarity/Actions)
- **Dynamic Blue:** #3969E7 (Primary CTAs)
- **Creative Purple:** #7D2AE7 (Premium Features/Accents)
- **Radius:** 8px for buttons, 12px for containers.
- **Vibe:** Minimalist, high-end e-commerce, spacious.

## 4. The Business Logic (30% Profit Guard)
- **Credit Value:** 1 Credit = 1 Nano Banana Pro + 1 Imagen 4 Ultra call (~₦292.50 cost).
- **Billing Strategy:** - Starter (₦12k): 28 Credits
  - Pro (₦25k): 60 Credits
  - Business (₦50k): 120 Credits
  - Agency (₦100k): 273 Credits
- **Deduction Rule:** Credits must be deducted via ATOMIC TRANSACTIONS. 
- **Soft Limit:** If balance is 0, allow low-res previews (Gemini 3 Flash) but block high-res exports.

## 5. Development Workflow
- **Component First:** All UI elements must be modular and placed in `/components/ui`.
- **Logic Isolation:** AI prompts must be handled in `/lib/ai/prompts.ts` to allow easy updates via Google Sheets.
- **Safety Step:** Implement an 'Image Verification' function to check for product distortion before saving.

