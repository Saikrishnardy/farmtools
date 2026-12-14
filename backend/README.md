# FarmTools API

The backend uses Java 21, Spring Boot 4.2.0, Maven, Spring MVC, Spring Data JPA, MySQL, Firebase Admin authentication, and Flyway.

> Railway and Vercel settings in this document describe the planned deployment configuration. FarmTools has not been deployed by these instructions.

## Local development

### Requirements

- Java 21 JDK
- Maven 3.6.3 or later (Maven 3.9.x is used for development)
- MySQL Server 8.0 or later
- Firebase service-account credentials for testing protected endpoints

### MySQL setup

Create a local database and a MySQL account with access to it. For example, in MySQL Workbench or the MySQL client:

```sql
CREATE DATABASE farmtools_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER 'farmtools_user'@'localhost' IDENTIFIED BY '<local-password>';
GRANT ALL PRIVILEGES ON farmtools_db.* TO 'farmtools_user'@'localhost';
```

The local `dev` profile uses `jdbc:mysql://localhost:3306/farmtools_db` by default. Set the database values in the shell that will run Maven:

| Variable | Local development value |
| --- | --- |
| `DB_URL` | `jdbc:mysql://localhost:3306/farmtools_db` |
| `DB_USERNAME` | Your local MySQL username |
| `DB_PASSWORD` | Your local MySQL password |

The application does not create or update tables in the `dev` profile. Hibernate schema generation remains disabled with `spring.jpa.hibernate.ddl-auto: none`; Flyway is disabled for local development.

### Firebase Admin credentials

For protected API requests, create a Firebase service-account key for the FarmTools Firebase project and store its JSON file outside the repository. Set `GOOGLE_APPLICATION_CREDENTIALS` to the file's absolute path. Do not commit the file or put its contents in application configuration.

```powershell
$env:GOOGLE_APPLICATION_CREDENTIALS = "C:\secure\farmtools-firebase-admin.json"
```

Development also supports Google Application Default Credentials. Firebase initialization is lazy in development: public health and equipment read endpoints do not require Firebase credentials, while protected operations return HTTP 503 if credentials are unavailable. Invalid, expired, or revoked ID tokens return HTTP 401. Revocation checking requires a connection to Firebase Authentication.

The equipment request DTO includes `ownerId` for compatibility, but the backend ignores the submitted value when creating records and assigns the UID from the verified Firebase ID token.

### Run locally

From the `backend` directory, set the database variables and activate the `dev` profile:

```powershell
$env:SPRING_PROFILES_ACTIVE = "dev"
$env:DB_URL = "jdbc:mysql://localhost:3306/farmtools_db"
$env:DB_USERNAME = "<local-db-user>"
$env:DB_PASSWORD = "<local-password>"
mvn spring-boot:run
```

The local default server port is `8080`; the optional `PORT` environment variable overrides it. The health endpoint is:

```text
http://localhost:8080/api/health
```

Expected response:

```json
{"status":"UP","service":"farmtools-api"}
```

Build and run tests with:

```powershell
mvn clean compile
mvn test
```

## Production environment variables

Configure these variables in the hosting platform's service environment settings. Do not put secrets in Git, YAML files, build commands, or logs.

| Variable | Purpose |
| --- | --- |
| `PORT` | Hosting platform-provided HTTP port. The local fallback is `8080`. |
| `SPRING_PROFILES_ACTIVE` | Set to `prod` to enable production database settings and Flyway. |
| `DB_URL` | Production MySQL JDBC URL. There is no localhost fallback in production. |
| `DB_USERNAME` | Production MySQL username. |
| `DB_PASSWORD` | Production MySQL password; configure as a secret. |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Firebase Admin service-account JSON; configure the complete JSON as a secret. |
| `FARMTOOLS_FRONTEND_ORIGIN` | Exact deployed frontend origin allowed by CORS, with scheme and host and no path (for example, the Vercel site's HTTPS origin). |

The production profile requires `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`; startup fails if they are absent. It also requires valid `FIREBASE_SERVICE_ACCOUNT_JSON`. Production Firebase initialization does not fall back to local credentials or Application Default Credentials. Never print this variable or credential contents.

## Vercel frontend configuration

Set `VITE_API_BASE_URL` in the Vercel frontend project's environment variables to the public **HTTPS backend origin**, without an `/api` suffix. The frontend service adds API paths such as `/api/equipment` itself.

Vite injects `VITE_API_BASE_URL` into the bundle at build time. Rebuild and redeploy the frontend after changing it. No production localhost fallback is used.

## Flyway schema management

Flyway is disabled in the default `dev` profile and enabled in the `prod` profile. Automatic baselining is disabled (`spring.flyway.baseline-on-migrate: false`), and Hibernate schema generation remains disabled (`spring.jpa.hibernate.ddl-auto: none`). The initial migration, `src/main/resources/db/migration/V1__initial_schema.sql`, creates the verified `equipment` table for a new, empty database only.

Do not start the production profile against an existing non-empty schema until it has been explicitly baselined. Automatic baselining is intentionally disabled; an unexpected non-empty database without Flyway history should fail rather than be silently adopted.

### Existing database: baseline before enabling Flyway

1. Back up the database and verify that its schema matches V1, including column definitions, primary key, engine, character set, and collation.
2. Set the target database connection values in environment variables. The example below uses placeholders only.
3. Run Flyway's explicit `baseline` operation at version 1. It creates the `flyway_schema_history` baseline entry; it does not execute V1 or change equipment rows. Use a Flyway CLI compatible with the Flyway version managed by this project.
4. Verify that `flyway_schema_history` contains the version 1 baseline entry.
5. Only after the baseline is verified, activate the `prod` profile for this database. Flyway will treat V1 as already represented and apply later migrations when added.
6. Compare row counts and equipment records with the backup to confirm they remain unchanged.

PowerShell example (run only after backup and schema verification):

```powershell
$env:DB_URL = "jdbc:mysql://<db-host>:3306/<database-name>"
$env:DB_USERNAME = "<db-user>"
$env:DB_PASSWORD = "<db-password>"
flyway -url="$env:DB_URL" -user="$env:DB_USERNAME" -password="$env:DB_PASSWORD" -baselineVersion=1 -baselineDescription="Existing equipment schema" baseline
```

Do not run the production application first against an unbaselined, non-empty schema.

### Fresh database: apply V1

1. Create an empty MySQL database. Do not create an `equipment` table manually.
2. Set `SPRING_PROFILES_ACTIVE=prod` and the `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` values for that database.
3. Set the production Firebase and frontend-origin variables described above.
4. Start the application. Flyway should execute V1 and create the `equipment` table; Hibernate remains set to `ddl-auto: none`.
5. Verify the successful version 1 entry in `flyway_schema_history` and compare `SHOW CREATE TABLE equipment` with V1.

Test both the fresh-database and existing-schema baseline paths against disposable MySQL databases before using production data.

## Planned Railway deployment

These are the intended Railway settings, not evidence of an existing Railway service or deployment:

- **Service root directory:** `/backend`
- **Build command:** `mvn clean package -DskipTests`
- **Start command:** `java -XX:MaxRAMPercentage=60 -jar target/farmtools-api-0.0.1-SNAPSHOT.jar`
- **Health-check path:** `/api/health`
- **Deployment builder:** Railway Railpack; a Dockerfile is not required for this plan.

Set the production environment variables in the Railway service dashboard before deployment. Configure `FARMTOOLS_FRONTEND_ORIGIN` to the exact Vercel origin and set `VITE_API_BASE_URL` separately in Vercel.

### Free-plan limits and reliability

Railway's free plan is resource-limited and usage-credit based. Current published limits include services that sleep when idle and wake on a request, up to 1 vCPU and 0.5 GB RAM per service, 1 GB ephemeral disk, and a single persistent volume of up to 0.5 GB. The current plan provides monthly usage credits; a service can stop or become unavailable when its available credits or resource limits are exhausted. Expect cold-start delay after sleep. Treat ephemeral disk as temporary and keep MySQL data on its persistent volume. These limits can change; verify them in Railway's [pricing and plan limits](https://railway.com/pricing) and [deployment documentation](https://docs.railway.com/deployments/reference) before setup.

This application and MySQL must fit within the free plan's compute, storage, and usage limits to remain at a $0 hosting cost. Do not upgrade or enable paid usage as part of this plan. Free-tier sleep and limited resources are not suitable for a production availability guarantee.
