# System architecture

```mermaid
flowchart LR
 UI[React or Angular] --> G[Gateway 8080]
 G --> S[Student 8081]
 G --> C[Course 8082]
 G --> M[Marks 8083]
 G -. lookup .-> E[Eureka 8761]
 S & C & M -. register .-> E
 S -->|Feign and LoadBalancer| C
 S -->|student-events| K[Kafka 9092]
 K --> M
 S --> SD[(studentdb)]
 C --> CD[(coursedb)]
 M --> MD[(marksdb)]
```

```mermaid
flowchart LR
 Browser --> Proxy[Demo server] --> App[Monolith 8090]
 App --> Student --> Department
 Student --> Course
 App --> Marks
 Student & Department & Marks & Course --> DB[(H2 or campusdb)]
```

The monolith shares one deployment and transaction boundary. Student stores an address, references a department and joins courses through an enrollment table. Marks refer to student and course IDs. The split deployment permits independent releases but introduces network failures and eventual event delivery. Student Service keeps local JPA relationship examples. Its remote catalog uses Course Service. The two course tables are independent.

## Distributed lab

Stop the demo. Build the jars as described in the README. Use Docker Compose with the supplied MySQL and Kafka services. In PowerShell, generate temporary credentials in the same terminal that starts the applications.

```powershell
$env:MYSQL_ROOT_PASSWORD = [guid]::NewGuid().ToString('N')
$env:DB_PASSWORD = [guid]::NewGuid().ToString('N')
$env:JWT_SECRET = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
$env:ADMIN_PASSWORD = [guid]::NewGuid().ToString('N')
$env:FACULTY_PASSWORD = [guid]::NewGuid().ToString('N')
$env:STUDENT_PASSWORD = [guid]::NewGuid().ToString('N')
docker compose up -d
docker compose logs mysql
```

Retain database passwords privately for restarts. Docker initializes the user and runs database/init.sql only on first startup. Hibernate creates the tables. Wait for MySQL and Kafka readiness. Use Java on PATH or the workspace JDK.

```powershell
$java = if (Test-Path './jdk21.0.13_1/bin/java.exe') { (Resolve-Path './jdk21.0.13_1/bin/java.exe').Path } else { 'java' }
$services = foreach ($name in 'eureka-server','course-service','marks-service','student-service','api-gateway') {
  Start-Process -FilePath $java -ArgumentList "-jar backend/$name/target/$name-1.0.jar" -WindowStyle Hidden -RedirectStandardOutput "$name.log" -RedirectStandardError "$name-error.log" -PassThru
}
$env:ADMIN_PASSWORD
```

Check [Eureka](http://localhost:8761) for registrations. Allow a minute for discovery. Run `npm run dev --prefix frontend/react` or `npm start --prefix frontend/angular` in another terminal. Both development servers forward /api to localhost:8080. Stop the Java processes from the original terminal with `$services | Stop-Process` and infrastructure with `docker compose stop`.

## API walkthrough

Select a Postman environment, set password to the current admin password and import Campus.postman_collection.json. Run in order against an unused LAB109 roll. For the standalone demo set base to http://127.0.0.1:8090. The collection saves token and record IDs in the environment. Clear these after the lab.

| Gateway path | Direct path | Purpose |
|---|---|---|
| /api/auth/login | 8081/auth/login | POST username and password |
| /api/students | 8081/students | q, department, page, size, sort=marks or studentName |
| /api/courses | 8082/courses | Course name |
| /api/marks | 8083/marks | studentId, courseId, score |
| /api/students/catalog | 8081/students/catalog | Remote courses and circuit state |
| /api/marks/notifications | 8083/marks/notifications | Latest 50 registrations in memory |

Collections support GET and POST. Append /{id} for GET, PUT and DELETE. Swagger runs at /swagger-ui/index.html on each business service. Gateway resolves service names and strips /api. Direct requests skip discovery routing. Services validate bearer JWTs independently. Tokens expire after 30 minutes and live in frontend memory. Student reads all lab records, faculty also writes, admin also deletes. Verify anonymous GET returns 401 and student DELETE returns 403. This is a local teaching configuration with shared role credentials and plain HTTP. Real deployment needs individual accounts, TLS, record-level permissions and managed secrets.

## Fault and event demonstration

Register a student and inspect marks-service.log and notifications. The post-commit producer sends a student ID and registration message. The consumer's notification history is temporary. Kafka outages can lose notifications because there is no transactional outbox.

Call the catalog with the bearer token. Expect CLOSED. Stop Course Service and repeat until the four-call window reaches 50% failures. Expect fallback with OPEN. Restart Course Service, wait for discovery and allow 10 seconds. The next probe enters HALF_OPEN. Two successful probes close the circuit. Inspect database/verify.sql in a MySQL client after creating records.

