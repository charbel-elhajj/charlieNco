# Implementation & Demo Plan: Charlie et Compagnie

## Phase 1: Shell & Visual Foundations
- [x] Initialize Next.js project with Tailwind CSS and Lucide React.
- [x] Establish layout wrapper: responsive header (brand logo, navigation links, primary CTA) and footer (legal notices, mention of Lachy, sitemap).
- [x] Implement custom Mascot placeholder component (`<CharlieAvatar />`) supporting static images, CSS wiggle, or loading states.

## Phase 2: Client Landing Page
- [x] **Hero Section:** Friendly headline with pun, subhead, CTA buttons ("Vérifier la disponibilité", "Découvrir la pension"), and Charlie mascot illustration.
- [x] **L'Esprit de Famille (About):** Joséphine's philosophy, her background walking dog packs in Lachy, safe home environment vs. industrial cages.
- [x] **Formules & Prestations:** Grid display of overnight stays, daycare, and à la carte extras (baths, paw moisturizing, splash pool sessions).
- [x] **Galerie & Vie à Lachy:** Visual gallery layout showing play yards, pools, rest corners, and country trail walks.
- [x] **Témoignages:** Reviews from initial community dog owners.

## Phase 3: Interactive Eligibility & Pre-Booking Funnel
- [x] **Eligibility Stepper / Quiz:**
  - Step 1: Dog profile (breed, size/weight, age).
  - Step 2: Temperament check (sociable with peers, calm around a small Maltese).
  - Step 3: Health checklist (vaccinations, parasite treatments).
  - Step 4: Outcome message. If eligible, unlock the booking request form; if not, suggest contact via email.
- [x] **Demande de Réservation Form:**
  - Date range picker (start and end dates).
  - Add-on selection (checkboxes for paw care, bath, custom treats).
  - Instant live total price estimator (mock dynamic calculation).

## Phase 4: Administrative Dashboard Mockup (Internal Demo)
- [x] **Capacity Tracker:** Daily visual calendar indicating booked slots out of the maximum 4 dogs per day.
- [x] **Fiche Pensionnaire:** Sample modal showing a dog's health record and dietary habits.
- [x] **Facturation Électronique Preview:** Modal showing a compliant invoice view (SIRET, VAT breakdown, legal mentions, Factur-X compatible layout).