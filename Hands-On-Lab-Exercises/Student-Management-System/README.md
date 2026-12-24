# Westbridge Student Management System

[Daily exercises](../README.md)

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
