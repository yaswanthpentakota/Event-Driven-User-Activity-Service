# API Documentation

## Overview

The Event-Driven User Activity Service provides a REST API for submitting user activity events. Events are validated, queued via RabbitMQ, and asynchronously processed by a consumer service that stores them in MongoDB.

## Base URL

```
http://localhost:3000
```

## Endpoints

### POST /api/v1/activities

Submits a user activity event for processing.

#### Request

- **Method**: POST
- **Content-Type**: application/json
- **Rate Limit**: 50 requests per minute per IP

#### Request Body

```json
{
  "userId": "string (required)",
  "eventType": "string (required)",
  "timestamp": "string (required, ISO-8601 format)",
  "payload": "object (required)"
}
```

#### Response Codes

- **202 Accepted**: Event successfully queued for processing
  ```json
  {
    "message": "Activity event accepted for processing"
  }
  ```

- **400 Bad Request**: Invalid request payload
  ```json
  {
    "error": "Validation error message"
  }
  ```

- **429 Too Many Requests**: Rate limit exceeded
  ```json
  {
    "error": "Too many requests from this IP, please try again later.",
    "retryAfter": 60
  }
  ```

- **500 Internal Server Error**: Server error
  ```json
  {
    "error": "Internal server error"
  }
  ```

#### Example Request

```bash
curl -X POST http://localhost:3000/api/v1/activities \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "eventType": "page_view",
    "timestamp": "2023-10-01T12:00:00.000Z",
    "payload": {
      "page": "/dashboard",
      "duration": 120
    }
  }'
```

#### Validation Rules

- `userId`: Non-empty string
- `eventType`: Non-empty string
- `timestamp`: Valid ISO-8601 date string
- `payload`: Valid JSON object

## Health Check

### GET /health

Returns the health status of the API service.

#### Response

- **200 OK**:
  ```json
  {
    "status": "OK"
  }
  ```

## Error Handling

All errors return JSON responses with appropriate HTTP status codes. Rate limiting includes a `Retry-After` header indicating seconds until reset.