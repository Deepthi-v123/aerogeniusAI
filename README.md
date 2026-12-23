<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>
About Aerolines is the full-stack airline booking app that handles route browsing, cabin-tier fare and seat tracking, and passenger reservation flows. In the codebase, the UI, service layer, shared types, and server entry point (App.tsx, services/, types.ts, server.ts) are split up so booking logic stays separate from presentation and environment config.   FeaturesFlight Search & Catalog: Browse scheduled routes and flight codes across carriers.Multi-Cabin Fares & Seat Tracking: Compare ECONOMY, BUSINESS, and FIRST fare tiers with live seat capacity and availability checks.Booking Management: Create and track passenger reservations (CONFIRMED / CANCELLED) linked to specific flights, fare pools, and language preferences.Relational Data Integrity: Enforces foreign keys, cascading deletes, uniqueness rules, and check constraints at the database layer..   

#run locally
1. Install dependencies:
   `npm install`
3. Run the app:
   `npm run dev`
