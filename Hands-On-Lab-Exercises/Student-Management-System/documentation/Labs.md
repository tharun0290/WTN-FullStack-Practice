# Practical exercise guide

The labs share working projects. Use this index to locate each exercise in the source.

| Practical | Source | Check |
|---|---|---|
| Spring REST | backend/monolith/src/main/java/campus | Trace StudentController to StudentService and StudentRepository. |
| MySQL and JPA | database and application.properties | Compare findByDepartment, findByStudentName and findByMarksGreaterThan to the verification SQL. |
| Advanced JPA | Student.java, Enrollment.java, StudentRepository.java | Compare /students?page=0&size=2&sort=marks to page 1. PUT /students/1/courses/1 after creating both records. |
| Validation | StudentService.java and Student.java | Submit blank names, duplicate email and marks 101. Expect 400, 409 and 400. |
| Tests and OpenAPI | backend/student-service/src/test and StudentController | Run Maven package, then compare MockMvc expectations with Swagger responses. |
| Microservices | backend and Architecture.md | Follow deployment, routing, circuit and event exercises. |
| React setup and components | frontend/react/src/main.jsx and App.jsx | Inspect props passed from Home to five sample StudentCards. |
| Events and state | App.jsx | Search the dashboard. Labs uses an uncontrolled input ref. Registration uses controlled fields. |
| Lifecycle and reuse | App.jsx | Increment and leave Labs. Compare class mount, update and unmount logs with effect cleanup. A plain component renders props, withLogger wraps lists and Counter delegates its display to a render function. |
| Router and context | App.jsx | Visit /students before login, sign in and open a student ID. Refresh clears the in-memory session. |
| Node | frontend/react/students.mjs | Node modules provide HTTP and filesystem streams. Buffer chunks are written as they arrive. npm manages packages and scripts. |
| TypeScript | frontend/angular/fundamentals.ts | Compare inherited name with Student's own marks and interface method. |
| Angular CLI and binding | frontend/angular/src/main.ts | Trace bootstrapApplication, RouterOutlet, profile rendering and department ngModel. |
| Directives and pipes | ParentComponent and StudentComponent | Compare @if and @for with *ngIf and *ngFor. @switch selects a role view like legacy ngSwitch with ngSwitchCase. Inspect formatted dates and registration fee. |
| Component communication | ChildComponent | Follow @Input into a card and @Output back to its parent. Observe lifecycle logs when filtering. |
| Services and routing | StudentService | Inspect HttpClient calls in the Network tab. Open /students/1. |
| Angular forms and Material | StudentComponent and ParentComponent | Toggle form type on Register, try an invalid email, sort the table and cancel the delete dialog. |
| Capstone | README and Architecture.md | Demonstrate two frontends, one API contract and distributed service recovery. |

## Debugging and review

A Spring context failure during testing reported a missing RxJava3FallbackDecorator. Inspect the deepest cause and run Maven dependency:tree. The Resilience4J starter and Spring Cloud transitive libraries used different versions. Aligning them at 2.2.0 restored context startup.

Review of StudentService identified a race between duplicate lookup and insert. The database unique constraint and exception handler back up the preliminary lookup. Further improvements include a separate request DTO, a durable outbox for registration messages, and optimistic locking for concurrent edits.

## Verification record

- Maven packaged all six Spring applications. Four Mockito tests and one MockMvc integration test passed.
- React and Angular production builds passed. The TypeScript exercise printed both outcomes.
- The Node replay ran all 19 collection requests against the H2 monolith and checked status codes. Postman desktop was not used.
- Chrome exercised both logins, dashboard loading, empty form validation and React student creation, update and deletion.
- MySQL scripts, Kafka delivery, Eureka discovery, gateway routing, circuit state transitions and interactive Swagger execution remain unverified in a live distributed deployment.

![Home](screenshots/home.png)
![Angular](screenshots/angular.png)
