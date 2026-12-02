# BST Collaboration Platform

The repository root Compose file starts PostgreSQL, the Spring Boot API, and the TanStack Start frontend:

```sh
cp .env.example .env
docker compose up --build
```

Open the frontend at <http://localhost:3000>. The API is published at <http://localhost:8080>. PostgreSQL data and backend uploads persist in named Docker volumes.

The example `.env` enables seeded demo campaigns and provides local reviewer/partner demo logins. Those credentials are embedded in the frontend bundle; disable demo seeding and remove the `VITE_DEMO_*` values before sharing or deploying. Compose also has a local-development JWT secret fallback; set a unique `JWT_SECRET` and change the database password before deployment.

`VITE_API_URL` is compiled into the frontend browser bundle. The default `http://localhost:8080` is intended for a browser accessing Docker on the same machine; set it to the externally reachable API origin in other deployments, then rebuild the frontend.

The backend API, storage, and migration details are documented in [`backend/README.md`](backend/README.md). Frontend-specific configuration is in [`frontend/README.md`](frontend/README.md).
