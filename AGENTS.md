# Agent Directives: Charlie et Compagnie

## 1. Project Overview
You are building the frontend MVP for "Charlie et Compagnie", a family-run canine boarding service ("pension canine familiale") located in Lachy (Marne, 51), France. The business is founded and operated by Joséphine. The official mascot is her male white Maltese bichon, Charlie.

## 2. Business Realities & Capacity Constraints
- **Capacity:** Strictly capped at 4 dogs simultaneously to maintain high comfort, safety, and individual care.
- **Location & Scope:** Situated in Lachy with an enclosed garden, dog pools, interactive toys, quality treats, and regular group walks in surrounding country trails.
- **Core Services:**
  - Pension de jour (Daycare)
  - Pension complète / Nuitée (Overnight boarding)
  - Promenades en meute / individuelles (Group & trail walks)
- **Extra "Pampering" Services (À la carte):**
  - Shampoing & bain doux (Gentle bath)
  - Soin hydratant coussinets & truffe (Paw & nose balm care)
  - Friandises gourmandes personnalisées
- **Admission Filter:** Strict vetting process (sociability, size compatibility, mandatory up-to-date vaccines including kennel cough / toux du chenil).

## 3. Scope of Work (Current Phase)
- 100% frontend React (Next.js App Router).
- Fully decoupled, reusable components with mocked JSON data layers ready for backend/API attachment.
- Zero backend routes for now, fully deployable on Vercel.
- Include administrative preview tools: an internal booking calendar mockup displaying the 4-dog capacity cap and an invoice preview compatible with French e-invoicing standards (*facturation électronique* / Factur-X mentions).

## 4. Tone & Language
- Language: French (UI text, microcopy, errors, alerts).
- Tone: Warm, humorous, trustworthy, featuring tasteful dog puns (*"Un séjour au poil"*, *"On a du flair"*).
- Rule: **STRICTLY NO EMOJIS anywhere in the UI.** Use Lucide icons or custom SVGs instead.

## 5. Files to look for
- `PLAN.md`: For the Demo rodmap
- `TECH_STACK_AND_CODE_GUIDELINES.md`: Tech Stack and code guidlines definition.
- `UI_GUIDELINES.md`: UI design guidelines


<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
