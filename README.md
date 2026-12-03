# SHOP.CO: E-commerce Web Application

A full-stack clothing store based on the "E-commerce Website Template (Freebie)" Figma design.

Author: Dilki Bhanusha
Submitted for:CyphLab Team Fit Interview, Intern Full Stack Developer
Repository: https://github.com/dilkisithari/shopco-ecommerce.git
Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Spring Boot 3.5, Spring Security, Spring Data JPA, Flyway, MySQL 8.

## Features
- Home page: hero, new arrivals, top selling, dress styles, sample customer reviews, newsletter signup
- Catalogue: search, filter by category / price / colour / size / style / sale, sorting, pagination
- Product page: colour and size selection, stock-aware quantity, reviews, related products
- Cart: kept in the browser, priced by the server, promo codes
- Accounts: register and sign in with JWT
- Checkout and order history (cash on delivery or bank transfer; no payment gateway)
- Responsive layout

## Screenshots
| Home | Shop |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Shop](docs/screenshots/shop.png) |

| Product | Cart |
|---|---|
| ![Product](docs/screenshots/product.png) | ![Cart](docs/screenshots/cart.png) |

## Quick start (Docker)
```bash
docker compose up --build
```
- Store: http://localhost:3000
- API docs (Swagger UI): http://localhost:8080/swagger-ui.html

Promo codes: `WELCOME20` (20%), `SAVE10` (10%). Create an account from the Sign in page.

## Try it in 2 minutes
1. Open http://localhost:3000 and click Sign in, then Create account.
2. Browse Shop, filter by size, colour and price, and open a product.
3. Pick a colour and size, add to cart, and apply promo code `WELCOME20`.
4. Check out (cash on delivery) and view the order under Orders.

## Manual setup
Requirements: JDK 17+, Maven 3.9+, Node.js 22+, MySQL 8.

```sql
CREATE DATABASE shop;
CREATE USER 'shop'@'localhost' IDENTIFIED BY 'shop';
GRANT ALL PRIVILEGES ON shop.* TO 'shop'@'localhost';
```
```bash
# terminal 1: API on :8080 (Flyway creates and seeds the tables)
cd backend
mvn spring-boot:run

# terminal 2: web on :3000
cd frontend
npm install
npm run dev
```

| Variable | Used by | Default |
|---|---|---|
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | API | local MySQL, `shop` / `shop` |
| `JWT_SECRET` | API | development-only value; set your own (32+ characters) |
| `PORT` | API | `8080` |
| `BACKEND_URL` | Web | `http://localhost:8080` |

## Architecture
```mermaid
flowchart LR
  B[Browser] -->|pages and /api| N[Next.js]
  N -->|server components: fetch| C
  N -->|/api rewrite| C
  subgraph API[Spring Boot]
    S[Security: JWT] --> C[Controllers]
    C --> V[Services]
    V --> R[JPA repositories]
  end
  R --> D[(MySQL)]
  F[Flyway migrations] --> D
```

### Project structure
```
backend/src/main/java/com/example/shop/
  config/      security and JWT
  controller/  REST endpoints
  service/     business rules (catalogue, pricing, cart, orders, auth)
  repository/  data access
  entity/      JPA entities
  dto/         request and response records
  exception/   problem-detail error handling
frontend/
  app/         routes
  components/  UI and client state
  lib/         API clients, types, formatting
tools/         seed data and product illustration generator
```

## Database design
```mermaid
erDiagram
  categories ||--o{ products : contains
  products ||--o{ product_variants : "has"
  products ||--o{ reviews : receives
  users |o--o{ reviews : writes
  users ||--o{ orders : places
  orders ||--|{ order_items : includes
  product_variants ||--o{ order_items : "ordered as"
  categories { bigint id PK
    varchar slug UK
    varchar name }
  products { bigint id PK
    varchar slug UK
    varchar name
    decimal price
    decimal original_price
    bigint category_id FK
    varchar style
    decimal rating
    int review_count
    int sold_count }
  product_variants { bigint id PK
    bigint product_id FK
    varchar color_name
    varchar size_label
    int stock }
  reviews { bigint id PK
    bigint product_id FK
    bigint user_id FK
    int rating
    varchar comment_text }
  users { bigint id PK
    varchar email UK
    varchar password_hash }
  orders { bigint id PK
    varchar order_number UK
    bigint user_id FK
    varchar status
    decimal total }
  order_items { bigint id PK
    bigint order_id FK
    bigint variant_id FK
    decimal unit_price
    int quantity }
  promo_codes { bigint id PK
    varchar code UK
    int percent_off
    boolean active }
  newsletter_subscribers { bigint id PK
    varchar email UK }
```
Order items store a snapshot of name, price, colour and size, so later catalogue edits do not change past orders.

## API
Base path `/api`. "Auth" means an `Authorization: Bearer <token>` header is required.

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/products` | | Query: `q, category, style, color, size, minPrice, maxPrice, onSale, sort, page, limit`. `sort`: `popular, newest, rating, price-asc, price-desc` |
| GET | `/products/{slug}` | | Product with variants |
| GET | `/products/{slug}/related` | | Up to 4 from the same category |
| GET | `/products/{slug}/reviews` | | Reviews, newest first |
| POST | `/products/{slug}/reviews` | Yes | One review per user per product |
| GET | `/reviews/featured` | | Recent reviews rated 4+ |
| GET | `/filters` | | Available filter values |
| POST | `/auth/register` | | Create account, returns token |
| POST | `/auth/login` | | Returns token |
| GET | `/auth/me` | Yes | Current user |
| POST | `/cart/quote` | | Price a cart |
| POST | `/orders` | Yes | Place an order |
| GET | `/orders` | Yes | Own order history |
| GET | `/orders/{orderNumber}` | Yes | Own order |
| POST | `/newsletter` | | Subscribe |

### Examples
```http
POST /api/auth/register
{ "name": "Test User", "email": "test@example.com", "password": "password123" }
```
```http
POST /api/cart/quote
{ "items": [{ "variantId": 1, "quantity": 2 }], "promoCode": "WELCOME20" }
```
```http
POST /api/orders
Authorization: Bearer <token>
{ "items": [{ "variantId": 1, "quantity": 2 }], "promoCode": null,
  "fullName": "Test User", "phone": "0771234567", "address": "1 Main Street",
  "city": "Colombo", "postalCode": "00100", "paymentMethod": "COD" }
```
Errors use RFC 7807 problem details, e.g. `{ "status": 409, "detail": "Not enough stock for ..." }`.

## Implementation notes
- **Server-side pricing:** the client sends only variant ids, quantities and a promo code.
- **No overselling:** stock is reserved with a conditional `UPDATE` inside the order transaction; any failure rolls the order back.
- **Ownership:** orders are always looked up by both order number and user id.
- **Security:** BCrypt password hashes, stateless HS256 JWT, validated request bodies.
- **Shareable filters:** all catalogue filters live in the URL.
- **Same-origin API:** Next.js rewrites `/api/*` to Spring Boot, so CORS configuration is unnecessary.

## Testing
```bash
cd backend && mvn test                              # pricing and stock-reservation unit tests
cd frontend && npm run build && npm run typecheck
```
GitHub Actions (`.github/workflows/ci.yml`) runs both on each push.

## Design notes and limitations
- Fonts are open-source substitutes (Archivo, DM Sans). Product images are original illustrations; third-party brand logos and photography are not included.
- Catalogue, reviews and headline statistics are sample content.
- The token is stored in `localStorage` for simplicity; a production build should use an HttpOnly cookie with CSRF protection.
- Not included: payment gateway, admin panel, password reset, rate limiting.

## Technical decisions and trade-offs
- MySQL + Flyway: versioned SQL migrations keep the schema reproducible on any machine, with no manual table setup.
- Server-side pricing: totals are calculated by the API, so a tampered browser cart cannot change prices.
- Next.js rewrite instead of CORS: the browser only talks to one origin, which keeps the security configuration simple.
- **Unit tests focus on the riskiest logic:** pricing, promo codes and stock reservation.

## What I would do with more time
- Move the JWT to an HttpOnly cookie with CSRF protection.
- Add an admin panel for products, stock and orders.
- Add a payment gateway, password reset and rate limiting.
- Add frontend and end-to-end tests (for example Playwright).
- Compare each page against the Figma design pixel by pixel and refine spacing and typography.