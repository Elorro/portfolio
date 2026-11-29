---
slug: atelier-commerce
tier: soporte
size: small
order: 5
lang: en
title: Atelier Commerce
tagline: "End-to-end demo e-commerce: catalog, cart, Stripe checkout in test mode, orders and an admin panel."
status: prototype
stack:
  - Next.js
  - TypeScript
  - Tailwind
  - Prisma
  - PostgreSQL
  - NextAuth
  - Stripe
  - Zod
  - Vitest
links:
  live: https://atelier-commerce.vercel.app
metrics:
  - id: tests_passing
    label: Passing tests (Vitest, 22 files)
    value: 41
    epistemic: declarado
    source: "Author's local run on atelier-commerce@2d74a2f (private repository)"
    as_of: '2026-11-28'
    recompute: 'CI=1 npm run test (vitest run) on atelier-commerce@2d74a2f, Node 26.13.0; requires access to the repository, which is private.'
  - id: demo_verified
    label: Live demo checked by hand
    value: 1
    epistemic: medido
    source: "Author's manual test: end-to-end purchase with a test card on atelier-commerce.vercel.app"
    as_of: '2026-11-02'
    recompute: 'Open https://atelier-commerce.vercel.app, add a product to the cart and complete the Stripe checkout with a test card; the order must be confirmed.'
honest_limit: "Demo project: the catalog is test data with no real inventory or real users, and payments use Stripe in test mode. The public /api/readiness endpoint returns 503 with ok:false (NEXT_PUBLIC_APP_URL is missing or not HTTPS, and the Stripe key is not live), observed on 2026-11-02 and again on 2026-11-28: by its own criteria the application is not ready for real production. The order-reconciliation cron job is unverified. The repository is private and has no CI or LICENSE; that is why the test count is declared: it cannot be recomputed from a public repository."
live_caveat: "Stripe is in test mode: no real money is charged and you must pay with a test card."
---
