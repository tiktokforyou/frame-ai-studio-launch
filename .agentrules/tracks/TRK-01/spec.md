# Track 01 Spec: Studio UI/UX System

## 1. Objective
Build the core application pages (Editor, Gallery, Billing) using the existing Stitch Landing Page as a visual and technical source of truth.

## 2. Visual Rules (Reference: /reference/code.html)
- **Primary Palette:** Must use #3769e6 (Dynamic Blue) for all primary actions and #07B9CE for innovation-focused accents.
- **Surface Geometry:** All main containers must use `rounded-xl` (12px). All interactive buttons must use `rounded-lg` (8px).
- **Typography:** Titles in 'Space Grotesk', Body in 'Noto Sans'.
- **Theme:** Default to the "Dark" state (`#111621`) for the Studio Editor to reduce eye strain for creators.

## 3. Page Requirements
### A. The Studio Editor ("The Engine")
- Central workspace: A large comparison slider (replicating the hero section interaction).
- Left Sidebar: Tooling for "Product Staging" and "Background Prompts."
- Right Sidebar: Export settings and "Distortion Guard" status indicator.

### B. The User Gallery ("The Catalog")
- Masonry layout for generated assets.
- Hover states: Must show "Download High-Res" or "Retry with Different Prompt" buttons using the Glassmorphism style from the Stitch export.

### C. The Billing & Plans ("The Conversion")
- Card-based layout for Starter, Pro, Business, and Agency tiers.
- Integration of the "Credit Balance" widget in the top navigation bar.
