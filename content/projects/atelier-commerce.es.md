---
slug: atelier-commerce
tier: soporte
size: small
order: 5
lang: es
title: Atelier Commerce
tagline: "E-commerce de demostración de punta a punta: catálogo, carrito, checkout con Stripe en modo de pruebas, pedidos y panel de administración."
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
    label: Pruebas aprobadas (Vitest, 22 archivos)
    value: 41
    epistemic: declarado
    source: "Ejecución local del autor en atelier-commerce@2d74a2f (repositorio privado)"
    as_of: '2026-11-28'
    recompute: 'CI=1 npm run test (vitest run) en atelier-commerce@2d74a2f, Node 26.13.0; requiere acceso al repositorio, que es privado.'
  - id: demo_verified
    label: Demo en vivo verificada a mano
    value: 1
    epistemic: medido
    source: 'Prueba manual del autor: compra de punta a punta con tarjeta de prueba en atelier-commerce.vercel.app'
    as_of: '2026-11-02'
    recompute: 'Abrir https://atelier-commerce.vercel.app, añadir un producto al carrito y completar el checkout de Stripe con una tarjeta de prueba; el pedido debe confirmarse.'
honest_limit: "Proyecto de demostración: el catálogo es de prueba, sin inventario ni usuarios reales, y los pagos usan Stripe en modo de pruebas. El endpoint público /api/readiness responde 503 con ok:false (falta NEXT_PUBLIC_APP_URL o no usa HTTPS, y la clave de Stripe no es live), observado el 2026-11-02 y de nuevo el 2026-11-28: la aplicación no está lista para producción real según sus propios criterios. El cron de reconciliación de órdenes no está verificado. El repositorio es privado y no tiene CI ni LICENSE; por eso la cifra de pruebas es declarada: no se puede recalcular desde un repositorio público."
live_caveat: "Stripe está en modo de pruebas: no se cobra dinero real y hay que pagar con una tarjeta de prueba."
---
