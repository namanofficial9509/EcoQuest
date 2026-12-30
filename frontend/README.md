# EcoQuest Frontend

Premium 3D interactive environmental sustainability landing page built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, and React Three Fiber.

## Location

The web application lives inside `frontend/apps/web/`.

## Getting Started

```bash
cd frontend/apps/web
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Key Features

- **Interactive 3D Floating Eco-Island (`EcoIslandCanvas`)**:
  - Sculpted polar terrain with procedural PBR albedo, tangent-space normal, and roughness maps (`IslandTerrain`).
  - Stratified rocky underside with overhanging moss collar and cliffside boulders.
  - Multi-variant instanced oaks, conifers, shrubs, and wildflowers (`IslandVegetation`).
  - **Two-person animated plantation activity** (`PlantationActivity`) driven by `THREE.AnimationMixer` and articulated bone-hierarchy rigs (digging with trowel, pouring with watering can, swaying sapling).
  - **Two-person animated cleanup activity** (`CleanupActivity`) driven by `THREE.AnimationMixer` (bending to collect shoreline plastic bottles, holding open garbage bag).
  - **Custom GLSL flowing stream** (`WaterSystem`) with animated ripples, foam edges, Fresnel sky reflections, and submerged pebbles.
  - **Custom GLSL plunging waterfall** (`Waterfall`) descending into a drifting cloud bank (`CloudLayer`) with mist/spray particles.
  - **Renewable energy district** (`RenewableEnergy`) with 3 rotating wind turbines, reflective photovoltaic solar array, eco-city glass buildings, and trail signpost.
  - Slow automatic rotation (~105s revolution), gentle floating/bobbing, pointer drag with inertia & damping, procedural local HDR `<Environment>` lightformers, ACES Filmic tone mapping, and graceful 2D fallback (`eco-island-fallback.jpg`) for WebGL failure or `prefers-reduced-motion`.
- **Full Landing Page Sections**:
  - Minimal Navbar (`Login`, `Get Started`).
  - Hero Section with 3 single-render frosted-glass Floating Opportunity Cards (desktop orbital layout, mobile stacked list).
  - 4-item Feature Strip (swipeable on mobile).
  - How It Works 4-step journey with staggered scroll reveal & connecting arrows.
  - Collective Impact banner with Intersection Observer one-shot count-up animations.
  - Explore Opportunities 5-card grid (desktop 5-col, mobile horizontal swipe).
  - Why Choose EcoQuest 6-card highlights grid.
  - Green Movement CTA banner with scroll-linked parallax landscape.
  - Community Stories working testimonial carousel (3 desktop cards, 1 mobile card).

## Assets & Limitations Note

- All visual assets are stored locally in `frontend/apps/web/public/images/` and generated specifically for EcoQuest (zero hotlinked external URLs or unlicensed assets).
- No backend, auth, database, or external API integration is included (strictly frontend mock data in `src/features/landing/data/landingData.ts`).
- Because the sandbox environment had no bundled third-party GLB character packs, the 3D human volunteers and Eco-Island diorama are built from sculpted procedural articulated rigs with real `THREE.AnimationMixer` keyframe clips, instanced foliage, and procedural canvas PBR textures (albedo, normal, roughness).
