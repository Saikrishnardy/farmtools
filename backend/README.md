# FarmTools API

The backend foundation uses Java 21, Spring Boot 4.2.0, Maven, Spring MVC, Spring Data JPA, and MySQL.

## Prerequisites

- Java 21 (JDK)
- Maven 3.6.3 or later
- MySQL Server 8.0 or later
- A local database named `farmtools_db` and a MySQL user with access to it

The application does not create or update database tables. Hibernate schema generation is disabled with `ddl-auto: none`.

## Configuration

Set these environment variables before starting the application:

| Variable | Required | Default |
| --- | --- | --- |
| `DB_URL` | No | `jdbc:mysql://localhost:3306/farmtools_db` |
| `DB_USERNAME` | Yes for a valid MySQL connection | Empty |
| `DB_PASSWORD` | Yes when required by the MySQL user | Empty |

Credentials are not stored in the repository. The application can compile and its health controller can be tested without database credentials, but normal application startup requires a reachable database and valid credentials because JPA is configured.

### PowerShell example

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/farmtools_db"
$env:DB_USERNAME = "your-local-db-user"
$env:DB_PASSWORD = "your-local-db-password"
```

Use your own local MySQL account values. Do not commit credentials.

## Run

From the `backend` directory:

```powershell
mvn spring-boot:run
```

The application listens on port `8080`. Check its health endpoint at:

```text
http://localhost:8080/api/health
```

Expected JSON response:

```json
{"status":"UP","service":"farmtools-api"}
```

## Build and test

```powershell
mvn clean compile
mvn test
```
