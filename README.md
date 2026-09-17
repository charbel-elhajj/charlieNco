# Charlie et Compagnie — site vitrine

Frontend MVP (Next.js App Router + Tailwind CSS) pour la pension canine familiale de Joséphine à Lachy (Marne, 51).
100 % frontend : aucune route backend, données mockées prêtes à remplacer par un future API.

## Démarrer

```bash
npm install
npm run dev
```

Opening [http://localhost:3000](http://localhost:3000) shows the Phase 1 shell (header, footer, mascot states).

## Structure

```text
src/
├── app/                    # layout (header/footer), page, not-found, mentions-legales
├── components/
│   ├── ui/                 # Button primitive
│   ├── layout/             # SiteHeader, SiteFooter
│   └── mascot/             # CharlieAvatar + CharlieMascotFace
├── data/                   # mock data layer (site facts, nav)
└── types/                  # shared TypeScript schemas
```

Design tokens (palette colors, animations) live **only** in `src/app/globals.css`.

## Roadmap

See `PLAN.md`. Phase 1 = shell & visual foundations; landing sections, eligibility funnel and admin mockup come next.
