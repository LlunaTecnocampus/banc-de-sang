# BST backend implementation tasks

Scope: TASK 1 only. Keep all application changes under `backend/`; do not modify the frontend. Do not add automated tests.

## Progress

- [x] Inspect repository; confirm `backend/` is empty and frontend remains out of scope.
- [x] Add this implementation checklist.
- [x] Create Spring Boot/Maven foundation and environment configuration.
- [x] Implement domain entities, repositories, and Flyway schema.
- [x] Implement validation, DTOs, centralized errors, and services.
- [x] Implement JWT authentication, registration, reviewer bootstrap, and authorization.
- [x] Implement campaign CRUD/review, public landings, visit tracking, and statistics.
- [x] Implement persistent local filesystem uploads and file serving.
- [x] Add idempotent optional frontend demo-data initializer.
- [x] Add Docker configuration and backend setup/API/storage documentation.
- [x] Compile all Java sources with Eclipse compiler and assemble the Spring Boot JAR with Maven (tests skipped).
- [ ] Run with PostgreSQL and Docker where available. Environment note: this machine has a Java runtime but no `javac`; standard Maven compile fails for that reason. Docker socket access is denied, and `sudo docker build` cannot prompt for credentials in this non-interactive session. No local PostgreSQL client/service is installed.

## Default frontend data to seed (optional demo mode)

- Organizations: Mercadona, TecnoCampus, PCComponentes.
- Campaigns: Batecs Solidaris (accepted/ACTIVE), Tecnodona (denied/DENIED), Dona sang amb PCComponentes (accepted/ACTIVE), Batecs Solidaris · Novembre (pending/PENDING).
- Map campaign start/end dates to offer validity, campaign title/text to campaign landing content, and supported reward/offer fields to their corresponding domain fields.
- Create one configured demo partner account per organization to preserve the one-account-per-organization rule. No hard-coded production credentials; demo seeding is opt-in and requires explicit passwords.
- The frontend mountain cover is hosted as a frontend asset, not available as a local backend file. Do not persist an external storage URL as a filesystem key; seed no cover unless a local copy is supplied.
- The frontend booking URL has no corresponding field in the specified data model; do not invent a database statistic or field for it.
