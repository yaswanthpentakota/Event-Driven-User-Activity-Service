# Event-Driven User Activity Service

An event-driven microservices architecture for processing user activity events asynchronously using RabbitMQ and MongoDB.

## Architecture

- **API Service**: Receives user activity events, validates input, and publishes to RabbitMQ queue.
- **Consumer Service**: Consumes messages from RabbitMQ, processes them, and stores in MongoDB.
- **RabbitMQ**: Message broker for asynchronous communication.
- **MongoDB**: NoSQL database for storing processed activity events.

## Key Concepts Demonstrated

- Event-driven architecture
- Asynchronous processing with message queues
- Input validation with Joi
- Rate limiting for API protection
- Message acknowledgment and error handling
- Docker containerization with health checks
- Unit testing with Jest and Supertest

## Running the Project

1. Clone the repository
2. Copy `.env.example` to `.env` and configure environment variables
3. Run `docker-compose up --build`
4. The API will be available at `http://localhost:3000`
5. RabbitMQ Management UI at `http://localhost:15672` (admin/admin)

## API Endpoints

### POST /api/v1/activities

Accepts user activity events.

**Request Body:**
```json
{
  "userId": "string",
  "eventType": "string",
  "timestamp": "ISO-8601 date string",
  "payload": {}
}
```

**Response:**
- 202 Accepted: Event queued for processing
- 400 Bad Request: Invalid input
- 429 Too Many Requests: Rate limit exceeded

**Example:**
```bash
curl -X POST http://localhost:3000/api/v1/activities \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "eventType": "login",
    "timestamp": "2023-01-01T00:00:00.000Z",
    "payload": {"ip": "192.168.1.1"}
  }'
```

## RabbitMQ Dashboard

Access the RabbitMQ management interface at `http://localhost:15672` with credentials `admin`/`admin` to monitor queues and message flow.

## Running Tests

### API Tests
```bash
npm run test:api
```

### Consumer Tests
```bash
npm run test:consumer
```

### All Tests
```bash
npm test
```

## Environment Variables

- `PORT`: API server port (default: 3000)
- `RABBITMQ_URL`: RabbitMQ connection URL
- `MONGO_URI`: MongoDB connection URI
- `RATE_LIMIT_WINDOW_MS`: Rate limit window in milliseconds (default: 60000)
- `RATE_LIMIT_MAX_REQUESTS`: Max requests per IP per window (default: 50)

## Docker Services

- **api**: Express.js API service with rate limiting
- **consumer**: Node.js consumer service for processing events
- **rabbitmq**: RabbitMQ message broker
- **mongo**: MongoDB database

All services include health checks for reliable orchestration.
    ├── package.json
    ├── package-lock.json
    │
    ├── docker-entrypoint-initdb.d/
    │   └── schema.sql
    │
    └── src/
        ├── app.js
        ├── server.js
        ├── worker.js
        ├── queue.js
        │
        ├── config/
        │   └── db.js
        │
        ├── middleware/
        │   ├── auth.js
        │   ├── role.js
        │   └── errorHandler.js
        │
        ├── routes/
        │   ├── auth.routes.js
        │   ├── posts.routes.js
        │   ├── public.routes.js
        │   └── media.routes.js
        │
        ├── models/
        │
        └── utils/
            └── slugify.js

------------------------------------------------------------------------

## Authentication & Roles

### Roles:

-   `author` -- Can create, update, schedule, publish posts
-   `public` -- Can only read published posts

JWT-based authentication secures protected endpoints.

------------------------------------------------------------------------

## Features Implemented

### Content Lifecycle

-   Create Draft
-   Schedule Post
-   Publish Immediately
-   Automatic publishing via worker

### Content Versioning

Every update stores previous version in `post_revisions` table.

### Full-Text Search

Uses PostgreSQL `tsvector` and `GIN` index for fast search queries.

### Redis Caching

-   Cache-aside strategy
-   Cache invalidation on update
-   Faster read performance

### Background Worker

Runs periodically and: - Detects scheduled posts - Publishes them
transactionally - Ensures idempotency

------------------------------------------------------------------------

## Database Schema

Tables:

-   `users`
-   `posts`
-   `post_revisions`

Indexes: - status - author_id - scheduled_for - published_at -
search_vector (GIN)

------------------------------------------------------------------------

## How To Run

### 1️. Clone Repository

``` bash
git clone https://github.com/sudheerimmidisetti/Build-a-Content-Publishing-API-with-Scheduled-Jobs-and-Versioning
cd Build-a-Content-Publishing-API-with-Scheduled-Jobs-and-Versioning
```

### 2️. Start All Services

``` bash
docker-compose up --build
```

API runs on:

    http://localhost:5000

------------------------------------------------------------------------

## API Endpoints

### Authentication

    POST /auth/login

### Author Routes (Protected)

    POST   /posts
    PUT    /posts/:id
    DELETE /posts/:id
    POST   /posts/:id/publish
    POST   /posts/:id/schedule
    GET    /posts/:id/revisions
    POST   /media/upload

### Public Routes

    GET /posts/published
    GET /posts/published/:id
    GET /search?q=keyword

------------------------------------------------------------------------

## Testing Checklist

-   JWT authentication working
-   Role-based access enforced
-   Slug uniqueness handled
-   Revision history stored
-   Scheduled publishing auto-executes
-   Redis caching verified
-   Search under 500ms
-   Docker fully functional

------------------------------------------------------------------------

## Performance & Reliability

-   Transactions used for multi-table operations
-   Idempotent background worker
-   Indexed database queries
-   Stateless API design
-   Secure parameterized SQL queries

------------------------------------------------------------------------
