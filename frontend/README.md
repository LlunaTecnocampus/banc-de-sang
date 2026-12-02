# BST Collaboration frontend

The frontend calls the Spring Boot API in `../backend`. Copy `.env.example` to `.env.local` and set:

- `VITE_API_URL` to the backend origin (defaults to `http://localhost:8080`).
- `VITE_DONATION_BOOKING_URL` optionally to a shared donation appointment URL. The current backend does not expose a campaign-specific booking URL, so the frontend does not infer one from the reward offer URL.
- `VITE_DEMO_REVIEWER_EMAIL`, `VITE_DEMO_REVIEWER_PASSWORD`, `VITE_DEMO_PARTNER_EMAIL`, and `VITE_DEMO_PARTNER_PASSWORD` to enable the demo login buttons. The credentials must match the backend's seeded users.

Run `bun install` and `bun run dev` from this directory. Configure the backend CORS allow-list to include the frontend origin.

Production builds use Nitro's `node-server` preset for a self-hosted VPS. Build and run the frontend directly with:

```sh
VITE_API_URL=https://api.example.com bun run build
HOST=0.0.0.0 PORT=3000 node .output/server/index.mjs
```

`VITE_API_URL` is embedded in the browser bundle at build time. For the complete Docker stack, copy the repository-root `.env.example` to `.env` and run `docker compose up --build` from the repository root; the frontend is served on port 3000.

The sample root environment enables demo seed data and supplies reviewer/partner demo logins. These credentials are bundled into the frontend for the demo buttons, so disable demo seeding and remove all `VITE_DEMO_*` settings outside local development.

Authentication uses a session-scoped JWT in `sessionStorage`; campaign, organization, landing, offer, and statistics data are loaded from the backend. Uploaded image files go to the backend filesystem storage API.

The backend maps campaign start/end dates to offer validity. Its public reward response includes the offer URL, but not the campaign landing slug, so the public reward view does not show a return-to-campaign link unless that slug is otherwise available. Statistics are limited to landing visits tracked by the backend.
