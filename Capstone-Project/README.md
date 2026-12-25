# Online Food Ordering and Delivery System

**Tibista** is a React and Spring Boot implementation of Case Study 10. Browse local kitchens, order a meal, simulate payment, follow preparation and delivery, and review the order.

[Architecture and API map](documentation/Architecture.md) · [MySQL tables](database/init.sql) · [Postman collection](documentation/Tibista.postman_collection.json) · [Screenshots](screenshots/)

## Start locally

In the prepared Windows workspace, double-click **Start-Demo.cmd**. Keep the terminal open. Once startup finishes, open [Tibista](http://127.0.0.1:5181). Stop with Ctrl+C. This demo runs all business controllers in one process with H2 and local events. Data resets at shutdown.

To run a second demo without stopping the first, run `node demo.mjs --second` from Capstone-Project. Open [the second demo](http://127.0.0.1:5182/login). It uses port 8187 for its API and has its own users and orders.

## Build from source

For a fresh checkout install JDK 21, Maven 3.9 and Node.js 22.12 or newer. Run these commands inside Capstone-Project.

```sh
mvn -f backend package
npm ci --prefix frontend
npm run build --prefix frontend
node demo.mjs
```

## Vite development

From the frontend folder, `npm run dev` serves the UI at http://localhost:5181 and proxies /api to the demo backend on 127.0.0.1:8186. Start the backend first. The combined launcher already serves both parts, so it needs no second Vite process. For a running Docker gateway use `npm run dev -- --mode gateway`. An explicit API_URL environment variable overrides either selection.

## Present the project

Use different browser tabs for each account. All four sample users share a password. By default the launcher prints a new temporary password at startup. To reuse a demo password, set `SAMPLE_PASSWORD` or save it in the ignored file `.tools/demo-password.txt` inside Capstone-Project before starting. Use 10–128 characters. The environment variable takes priority. The launcher keeps configured passwords off screen.

| Account | Walkthrough |
|---|---|
| customer@tibista.test | Search for biryani, add a dish, open Bag, enter a sample address, place the order and confirm simulated payment. |
| owner@tibista.test | Open Orders, start preparing, then mark the meal ready. Kitchen also supports registering a restaurant and editing menu items. |
| rider@tibista.test | Accept the delivery, pick it up and mark it delivered. |
| admin@tibista.test | View orders and total simulated revenue. |

Return to the customer tab to see status updates and notifications. Rate the delivered order. Select a restaurant name in Explore to view reviews. Customers and owners can register on the [sign-up page](http://127.0.0.1:5181/signup). No payment details or real delivery information are needed.

The demo starts with 18 dishes across 10 categories. Use the food photos to filter and the heart buttons to save favorites on this browser. Menu categories follow the selected dish photo. This sample catalog and its generated food photos are illustrative.

## Testing

Maven runs JUnit and Mockito tests. With the local demo stopped, run `node demo.mjs --test --replay` to start a fresh instance, run the Chrome checks, replay the 18 Postman requests and stop automatically. Google Chrome must be installed. The test saves screenshots to screenshots/. Keep ports 8186 and 5181 free.

The browser suite checks registration, category filters, favorites, customer checkout, delivery, an admin revenue view, payment retries, order privacy, owner menu management, notifications and OpenAPI. It uses the demo profile. This does not test Kafka delivery or MySQL persistence.

### Demo walkthrough

1. [Create an account](screenshots/signup.jpg) or use the seeded customer login.
2. [Choose dishes](screenshots/explore.jpg) and [check the total](screenshots/checkout.jpg).
3. After simulated payment, use the owner's Orders tab and the rider's delivery board. [Track the order](screenshots/tracking.jpg) as the rider moves through each stage.
4. [Review the meal](screenshots/review.jpg) and inspect the [admin dashboard](screenshots/admin.jpg).

For manual testing, open [Swagger UI](http://127.0.0.1:8186/swagger-ui/index.html), call POST /api/auth/login and paste the returned token into Authorize. For Postman, import the collection, set the environment variable password to the sample password and run in order against a fresh demo. The collection stores a temporary token, which should be cleared after use.

## Distributed mode

Build the jars and frontend first. Docker Compose runs eight business service instances, Eureka, Gateway, MySQL, Kafka and Nginx. Create a private .env file in Capstone-Project with unique random values for JWT_SECRET (at least 32 characters), DB_PASSWORD and SAMPLE_PASSWORD (at least 10 characters). Keep the passwords for subsequent runs with the same database volume. The existing internal tiffin schema and Java package names are retained for compatibility.

```sh
docker compose up -d
docker compose ps
```

Allow time for [Eureka](http://127.0.0.1:8761) registration and gateway refresh. Check http://127.0.0.1:8080/api/menu before opening the frontend. Set Postman base to http://127.0.0.1:8080 for this mode. MySQL initializes the schema on first startup. Run `docker compose stop` to stop the containers. Distributed mode requires a separate live validation with Docker.

The [Nginx frontend](http://127.0.0.1:8088) serves the production build with a fallback for client routes such as /signup. It forwards /api to Gateway. This is a local deployment configuration. Before public launch remove sample accounts, configure HTTPS and a real payment processor, and verify the distributed flow.

![Tibista menu](screenshots/homepage.jpg)
