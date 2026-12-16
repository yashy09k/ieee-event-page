# IEEE Computer Society — Event Experience

A reusable React + Vite + Tailwind event site with Upcoming, Live, and Completed states.

## Preview and run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The root route opens **NEXUS / 26**. Use **All events** in navigation for the listing page. Production output is generated with `npm run build` and can be served with `npm run preview`.

Routes use hash navigation so the static single-file build works without server rewrite rules:

- `#/` — featured upcoming event
- `#/events` — filterable event listing
- `#/event/nexus-26` — upcoming example
- `#/event/signal-live` — live example
- `#/event/kernel-25` — completed example

## Edit content for a new event

Everything editorial lives in **`src/data/events.ts`**:

- `siteConfig`: organization, replaceable black logo, contact, social links, sponsors
- `events`: event dates, poster/video, venue, About copy, benefits, schedules, speakers, prizes/winners, rules, galleries, team, FAQs, resources, and sample live attendance
- `registration.fields`: schema-driven form controls (`text`, `email`, `phone`, `dropdown`, `radio`, `checkbox`, `textarea`, `file`)
- `registration.memberFields`: fields repeated for team members

Add another object to `events` with a unique `id` and `slug`; it automatically appears on the listing and at `#/event/<slug>`. Demo dates are relative so every state remains previewable. Replace the `at()` / `relative()` values with fixed ISO dates for a real launch.

Image objects include `src`, `alt`, `ratio`, and `label`. Replace the Pexels URLs with local assets (for example `/images/poster.jpg`) and keep meaningful alt text. Set `siteConfig.logo.src` to your black IEEE CS logo.

The yellow accent is the single `--accent` variable near the top of `src/index.css`. All other theme tokens are grouped directly below it.

## Backend integration

- Replace `submitRegistration()` in **`src/lib/api.ts`**. It receives the event, registration mode, generated field values, team members, consent, waitlist flag, and real `File` objects.
- WhatsApp group URLs are intentional placeholders in `events.ts`; set the chapter’s actual invite links before launch.
- Referral links are generated and shareable, but attribution requires a backend.
- Feedback, notification preferences, certificates, and live attendance are explicit **local preview fallbacks**, persisted in `localStorage`. Connect your own APIs for centralized collection/verification.
- The payment panel is intentionally inert and clearly marked for later provider configuration.

## Preview controls

The small **Preview** button at the lower-left switches the current page among Upcoming, Live, and Completed. **Set seats to zero** previews the waitlist. These local overrides are persisted per event and can be reset in the panel.

## Implementation notes

- Motion powers masked entrances, once-only viewport reveals, staggered cards, number/stat animation, schedule progress, and the hero’s scroll-linked title/grid/poster scene.
- `MotionConfig reducedMotion="user"`, local reduced-motion checks, and CSS fallbacks respect accessibility preferences.
- Theme selection is applied before first paint in `index.html`, then persisted by `src/hooks/useTheme.tsx`.
- QR codes are generated locally with `qrcode.react`; calendar `.ics`, Google Calendar URLs, resource downloads, and SVG certificates are generated from actual event state.
