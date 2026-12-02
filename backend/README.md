# BST Collaboration API

Spring Boot REST API for the BST collaboration platform. The full application is started from the repository-root Compose configuration.

## Requirements

- Java 21 and Maven 3.9+ for local development, or Docker with Compose.
- PostgreSQL 15+.
- A base64-encoded JWT signing secret containing at least 256 bits.

## Run the full stack with Docker Compose

From the repository root:

```sh
cp .env.example .env
docker compose up --build
```

The frontend listens on `http://localhost:3000`, the API on `http://localhost:8080`, and PostgreSQL on `localhost:5432`. PostgreSQL and uploaded files use named Docker volumes. Compose includes a local-only JWT secret fallback; set unique credentials in the root `.env` before any non-local use.

## Run locally

Create a PostgreSQL database and role, then configure the environment. For example:

```sh
export DATABASE_URL=jdbc:postgresql://localhost:5432/bst
export DATABASE_USERNAME=bst
export DATABASE_PASSWORD='replace-me'
export JWT_SECRET="$(openssl rand -base64 32)"
export CORS_ALLOWED_ORIGINS=http://localhost:5173
export STORAGE_DIRECTORY="$PWD/uploads"
mvn spring-boot:run
```

Flyway applies database migrations at startup. Hibernate validates the migrated schema and does not create or alter tables.

## Configuration

For local backend development, copy `backend/.env.example` and configure the values below. For the full Docker stack, use the repository-root `.env.example`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD` | PostgreSQL connection |
| `JWT_SECRET` | Base64 JWT HMAC key, at least 256 bits |
| `JWT_EXPIRATION` | Token lifetime, ISO-8601 duration (default `PT8H`) |
| `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins |
| `STORAGE_DIRECTORY` | Local persistent directory for uploaded files |
| `STORAGE_MAX_FILE_SIZE` | Upload limit in bytes (default 5 MiB) |
| `BST_REVIEWER_BOOTSTRAP_ENABLED` | Enable one-time environment-based reviewer creation |
| `BST_REVIEWER_EMAIL`, `BST_REVIEWER_PASSWORD`, `BST_REVIEWER_NAME` | Controlled reviewer bootstrap credentials |
| `BST_DEMO_DATA_ENABLED` | Enable idempotent frontend sample campaign seeding |
| `DEMO_*_EMAIL`, `DEMO_*_PASSWORD` | One partner login per seeded organization |

Never use development secrets or demo credentials in production. Reviewer bootstrap requires an email and a password of at least 12 characters; it creates a reviewer linked to a BST organization. It does not change the password of an existing reviewer. Public registration always creates `PARTNER_USER`.

### Demo data

With `BST_DEMO_DATA_ENABLED=true`, startup idempotently seeds Mercadona, TecnoCampus, and PCComponentes with the four frontend sample campaigns and their landings/offers. It also requires reviewer bootstrap email/password and three demo partner passwords (each at least 12 characters), because approved/denied samples need reviewer metadata and every organization must have exactly one user. The seeded campaign statuses are `ACTIVE`, `DENIED`, `ACTIVE`, and `PENDING` respectively.

The sample mountain image is referenced by a frontend-hosted asset URL and is not a backend-local file, so no external file key is seeded. Campaign booking URLs are not represented by the supplied backend data model and are not persisted. To supply a cover, upload a local image with the file API.

## Local file storage and production persistence

Files are stored only on the application's local filesystem under:

```text
uploads/
├── organizations/
└── campaigns/
```

The database stores relative keys, not file contents. Uploads accept JPEG, PNG, and WebP images, and are limited by `STORAGE_MAX_FILE_SIZE` (5 MiB by default). The service validates image signatures and uses server-generated names.

For production, mount `STORAGE_DIRECTORY` on persistent storage that survives container replacement/redeployment, and include that directory in regular backups. Back up the PostgreSQL database and upload volume together so database keys continue to reference their files. No cloud file storage is used.

## API

All request/response bodies are JSON except multipart file uploads. Protected endpoints use `Authorization: Bearer <token>`. IDs are `Long`; DTOs are returned instead of JPA entities.

### Authentication

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Transactionally creates organization + partner account |
| `POST` | `/api/auth/login` | Public | Returns a bearer JWT and user DTO |
| `GET` | `/api/auth/me` | Authenticated | Current authenticated user |
| `POST` | `/api/auth/logout` | Authenticated | Stateless logout-compatible response |

Registration JSON:

```json
{
  "email": "partner@example.org",
  "password": "a-long-unique-password",
  "displayName": "Campaign Manager",
  "organizationType": "COMPANY",
  "organizationName": "Example Ltd",
  "legalName": "Example Legal Ltd"
}
```

JWT logout is client-side token disposal; stateless bearer tokens are not individually revoked by this endpoint. Tokens remain valid until expiration unless the signing key is rotated.

### Campaigns

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/campaigns` | Authenticated | Partner sees own organization; reviewer sees all |
| `GET` | `/api/campaigns/{id}` | Authenticated | Campaign detail with landing, offer, and reward landing |
| `POST` | `/api/campaigns` | Authenticated | Creates campaign and all three associated records |
| `POST` | `/api/campaigns?organizationId={id}` | Reviewer | Creates a campaign for the selected organization |
| `PUT` | `/api/campaigns/{id}` | Authenticated | Updates campaign and associated content within access rules |
| `DELETE` | `/api/campaigns/{id}` | Authenticated | Deletes campaign and dependent database records |
| `PATCH` | `/api/campaigns/{id}/review` | Reviewer | Reviews a pending campaign |
| `GET` | `/api/campaigns/{id}/statistics` | Authenticated | Totals and 28 UTC daily visit counts |
| `GET` | `/api/organizations` | Authenticated | Partner sees own organization; reviewer sees all organizations |

Create/update requests contain:

```json
{
  "name": "Community blood drive",
  "description": "Campaign description",
  "campaignLanding": { "slug": "community-blood-drive", "title": "Donate together", "body": "Landing content" },
  "offer": {
    "description": "Thank-you offer",
    "validFrom": "2026-12-01T00:00:00Z",
    "validUntil": "2027-01-01T00:00:00Z",
    "externalOfferUrl": "https://example.org/offer"
  },
  "rewardLanding": { "slug": "community-reward", "title": "Thank you", "body": "Reward content" }
}
```

Slugs are generated from title/name when omitted. Partner ownership and campaign creator are always derived from the JWT, never from submitted IDs. Review accepts `{"status":"ACTIVE","comment":"Approved"}` or `{"status":"DENIED","comment":"Please revise ..."}`. Only `PENDING` campaigns can be reviewed.

### Public landings and uploads

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/public/campaigns/{slug}` | Public | Active campaign landing; records a campaign visit |
| `GET` | `/api/public/rewards/{slug}` | Public | Active reward landing; records a reward visit |
| `POST` | `/api/files/organizations/{organizationId}/logo` | Authenticated | Multipart field `file`; own organization or reviewer |
| `POST` | `/api/files/campaigns/{campaignId}/cover` | Authenticated | Multipart field `file`; campaign access rules apply |
| `GET` | `/api/files/{organizations\|campaigns}/{filename}` | Public | Serves an uploaded image |

File response JSON is `{ "key": "campaigns/<generated-name>.jpg", "url": "/api/files/campaigns/<generated-name>.jpg" }`. Public landing responses include relative file-serving URLs. Only active campaigns are publicly accessible; draft/rejected slugs return 404.

### Statistics

`GET /api/campaigns/{id}/statistics` returns total campaign landing visits, total reward landing visits, and 28 UTC daily entries (including zero-count days). The schema does not track reservations, QR scans, or reward clicks; those are not reported.

## Data model notes

- Flyway migration `V1` defines all domain tables, foreign keys, unique slug/account constraints, validity checks, and visit indexes.
- Each organization is created together with its single user in one application transaction. The database enforces the maximum of one account per organization with a unique foreign key; the application creation flows enforce that organizations are not left account-less.
- Reviewer accounts have their own BST organization, preserving the organization/user one-to-one relationship.
- Campaign dates shown in the frontend seed data are represented through offer validity timestamps, as the supplied campaign schema has no separate campaign date columns.
- Error responses use a consistent JSON envelope with status, path, and validation details.

## Testing

No automated tests are included, per project requirements. Build with `mvn -DskipTests package` from `backend/` or `docker compose build backend` from the repository root.
