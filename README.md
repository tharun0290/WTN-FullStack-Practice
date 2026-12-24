# WTN Full Stack Practice

[Daily exercises](#daily-exercises) · [Lab guide](documentation/Labs.md) · [Architecture](documentation/Architecture.md) · [Individual capstone](Capstone-Project/)

## Westbridge student management labs

Select **Sign up** in React or Angular to create a member account with your name, email and a password of at least ten characters. Accounts work across both interfaces connected to the same API. A member can browse courses and use React study tools. Course bookmarks are stored per account in this browser. Staff access is separate. Signing up never grants access to the student directory.

The embedded demo resets accounts and academic records on shutdown. The MySQL configuration persists accounts in portal_accounts. Public sign-up has no email verification or password recovery. Use test data only.

For a second demo alongside the original, run `$env:CAMPUS_PORT_OFFSET='100'; node demo.mjs` in PowerShell and open http://127.0.0.1:5273 or http://127.0.0.1:4300.

Campus gives an academic office one place to register students, maintain course records and record marks. The React application and Angular dashboard share a Spring Boot API. The monolith supports a standalone demonstration. The split services add discovery, notifications and fault tolerance.

## Run the prepared Windows demo

After building from source, double-click **Start-Demo.cmd** on Windows. Allow about 30 seconds. Keep the terminal open and use the temporary admin password it prints.

- [React application](http://127.0.0.1:5173) — open the dashboard and sign in as **admin**.
- [Angular dashboard](http://127.0.0.1:4200) — use the same credentials.
- [Swagger UI](http://127.0.0.1:8090/swagger-ui/index.html) — POST /auth/login with username and password. Paste the returned token into Authorize.

The demo starts with five sample students. H2 resets on exit. Stop with Ctrl+C. Notifications require the distributed configuration. Do not enter real student data.

## Build from source

Use JDK 21, Maven 3.9 and Node.js 22.12+ with npm. Run from the project root.

```sh
mvn -f backend package
npm ci --prefix frontend/react
npm ci --prefix frontend/angular
npm run build --prefix frontend/react
npm run build --prefix frontend/angular
node demo.mjs
```

For automated checks run `node demo.mjs --test` with Google Chrome installed and the interactive demo stopped. It replays the collection and exercises both dashboards. Use `npm run labs --prefix frontend/angular` for TypeScript and `node frontend/react/students.mjs` for the Node HTTP exercise on port 3030.

## Demonstration

1. Search for Diya and open her profile. Register a new student with a unique alphanumeric roll, email, department, gender and marks from 0 to 100.
2. Change the marks. Refresh Angular's Students page to see the same record. Sort by marks, filter by department and select a card.
3. Create a course in React. Use its numeric ID and the student's ID on the Marks page. The profile mark is a separate summary field. Course scores do not recalculate it.
4. Delete the score before removing the course and student. The services accept numeric references without enforcing cross-database foreign keys.
5. Open Tools for the session counter and grade calculator. The demo uses a 40% average pass threshold. Filter the directory by department, sort by marks, export the filtered rows as CSV or open a profile to print it.

[Lab guide](documentation/Labs.md) · [Distributed setup and diagram](documentation/Architecture.md) · [Postman collection](documentation/Campus.postman_collection.json) · [Screenshots](documentation/screenshots) · [Exercise guide](documentation/Labs.md)

![React student dashboard](documentation/screenshots/react.png)


## Daily exercises

Days 1–13 cover Spring, 14–23 cover React and Node, and 24–33 cover TypeScript and Angular. The React mini-project has its own review day. The shared source lives in backend and frontend.

| Day | Exercise |
|---|---|
| 01 | [Spring REST](Day-01-Spring-REST/) |
| 02 | [Spring Data JPA](Day-02-Spring-Data-JPA/) |
| 03 | [JPA Advanced](Day-03-JPA-Advanced/) |
| 04 | [Exception Handling](Day-04-Exception-Handling/) |
| 05 | [Spring Testing](Day-05-Spring-Testing/) |
| 06 | [OpenAPI](Day-06-OpenAPI/) |
| 07 | [Introduction to Microservices](Day-07-Introduction-to-Microservices/) |
| 08 | [Independent Services](Day-08-Independent-Services/) |
| 09 | [Eureka Discovery](Day-09-Eureka-Discovery/) |
| 10 | [Spring Cloud Gateway](Day-10-Spring-Cloud-Gateway/) |
| 11 | [Circuit Breaker](Day-11-Circuit-Breaker/) |
| 12 | [Kafka Events](Day-12-Kafka-Events/) |
| 13 | [Backend Evaluation](Day-13-Backend-Evaluation/) |
| 14 | [React Setup](Day-14-React-Setup/) |
| 15 | [React Components](Day-15-React-Components/) |
| 16 | [React Props State](Day-16-React-Props-State/) |
| 17 | [React Events Lifecycle](Day-17-React-Events-Lifecycle/) |
| 18 | [React Forms](Day-18-React-Forms/) |
| 19 | [Higher Order Components](Day-19-Higher-Order-Components/) |
| 20 | [Context Router](Day-20-Context-Router/) |
| 21 | [Routing NodeJS](Day-21-Routing-NodeJS/) |
| 22 | [React API Integration](Day-22-React-API-Integration/) |
| 23 | [React Mini Project](Day-23-React-Mini-Project/) |
| 24 | [TypeScript](Day-24-TypeScript/) |
| 25 | [Angular CLI](Day-25-Angular-CLI/) |
| 26 | [Angular Binding](Day-26-Angular-Binding/) |
| 27 | [Angular Directives Pipes](Day-27-Angular-Directives-Pipes/) |
| 28 | [Angular Component Communication](Day-28-Angular-Component-Communication/) |
| 29 | [Angular Lifecycle](Day-29-Angular-Lifecycle/) |
| 30 | [Angular Services DI](Day-30-Angular-Services-DI/) |
| 31 | [Angular Routing](Day-31-Angular-Routing/) |
| 32 | [Angular Forms](Day-32-Angular-Forms/) |
| 33 | [Angular Material](Day-33-Angular-Material/) |
