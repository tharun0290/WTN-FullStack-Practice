# Tibista architecture

Customers, restaurant owners and riders need one reliable view of an order. The server calculates the price, keeps the purchased items and total as a snapshot, and restricts each status transition to the responsible party.

```mermaid
flowchart LR
 React --> Nginx --> Gateway
 Gateway -. discovery .-> Eureka
 Gateway --> Auth & User & Restaurant & Menu & Order & Payment & Delivery & Notification
 Auth & User & Restaurant & Menu & Order & Payment & Delivery & Notification --> DB[(MySQL)]
 Order & Payment & Delivery -->|order-events| Kafka
 Kafka --> Notification
```

## Deployment

The gateway and Eureka have separate builds. Eight independently started Spring Boot instances use the kitchen artifact. Each Spring profile activates its corresponding controllers, and each instance registers with Eureka. The services share one MySQL schema to coordinate order transitions. This simplifies transactions but couples database migrations across services. Nginx serves the React build and proxies /api to the gateway without stripping the prefix.

| Profile | API | Responsibility | Local Docker port |
|---|---|---|---|
| auth | /api/auth | Public signup for customers and owners, login, JWT issuance | 8090 |
| user | /api/users | Profile and default delivery address | 8091 |
| restaurant | /api/restaurants | List, register, rename, archive | 8092 |
| menu | /api/menu | Public menu and owner-managed CRUD | 8093 |
| order | /api/orders | Checkout, order lists, preparation, cancellation and reviews | 8094 |
| payment | /api/payments | Simulated payment and reference | 8095 |
| delivery | /api/delivery | Claim, pickup and completion | 8096 |
| notification | /api/notifications | Kafka consumer and personal inbox | 8097 |

## Data and workflow

```mermaid
erDiagram
 accounts ||--o{ restaurant : owns
 restaurant ||--o{ dish : offers
 restaurant ||--o{ purchases : fulfills
 accounts ||--o{ purchases : places
 accounts o|--o{ purchases : delivers
 accounts ||--o{ alert : receives
```

Prices are whole Indian rupees. One bag contains dishes from one restaurant. Order stages progress through UNPAID, PAID, PREPARING, READY, ASSIGNED, ON_THE_WAY and DELIVERED. Customers can remove unpaid orders and review a delivered purchase once. Payment checks the server total and reuses the original reference on retry. Optimistic locking prevents conflicting updates such as a second rider claiming the same order.

Each successful stage change after checkout publishes a Spring event. In distributed mode a post-commit listener produces customerId:orderId:stage keyed by order ID on order-events. The notification instance stores an alert. The demo invokes its local listener instead. No outbox or deduplication is implemented, so broker outages or retries can cause missed or repeated alerts. The UI polls order status every six seconds. Tracking shows the assigned rider and delivery stage, without GPS.

## Security and scope

Spring Security validates HS256 tokens. Passwords use salted PBKDF2 hashes. The React app holds tokens in memory for up to one hour. Reloading signs out and clears the bag. Role checks and ownership checks protect writes. Demo accounts share a temporary password. Use synthetic data only. Production use would require isolated credentials, TLS, rider onboarding, account verification, a payment provider and reliable event delivery.
