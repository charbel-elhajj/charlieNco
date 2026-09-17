# Tech Stack & Code Guidelines

## 1. Technical Choices
- **Framework:** Next.js 14+ (App Router, React 19/18).
- **Styling:** Tailwind CSS (utility-first, zero runtime CSS overhead).
- **Icons:** `lucide-react` (clean, tree-shakeable vector icons).
- **Component Primitives:** Headless UI or Radix UI (for accessible dialogs, tabs, and selects).
- **Animations:** Framer Motion (for smooth micro-interactions, modal transitions, and accordion reveals).
- **Deployment:** Vercel (zero-config, preview builds on every Git branch).

## 2. Architecture & File Structure
```text
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx               # Client landing page
│   ├── eligibilite/           # Qualification funnel
│   └── admin/                 # Internal demo dashboard
├── components/
│   ├── ui/                    # Base primitives (Button, Modal, Card, Badge)
│   ├── landing/               # Hero, Services, Gallery, Testimonials
│   ├── booking/               # Stepper, Add-ons calculator, Calendar
│   ├── admin/                 # Capacity grid, Invoice mock
│   └── mascot/                # Charlie illustrations, animations
├── data/
│   ├── services.ts            # Prices, descriptions, add-on costs
│   ├── mock-bookings.ts       # 4-dog capacity seed data
│   └── testimonials.ts        # Client reviews
└── types/
    └── index.ts               # TypeScript schemas
```

## 3. Clean Code Rules
Component-Driven: No massive monolithic page files. Break components down whenever a block exceeds 80 lines.

KISS & Separation of Concerns: Logic lives in custom hooks or small helper functions; presentation components remain declarative.

Mock-Ready: Hardcode business data into structured TypeScript files (/data/*) so replacing them with database calls or server actions requires zero UI rewrite.

Accessibility: All clickable elements must have appropriate aria-label tags, especially when using icon-only buttons.