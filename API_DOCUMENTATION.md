# Local Connect API Documentation

Base URL (local): `http://localhost:5000/api`

All requests and responses use JSON.

## Authentication

Private routes need a token in the request header:

```
Authorization: Bearer <token>
```

The token is returned by the register and login APIs. It is valid for 7 days.

## Roles

| Role | Who |
|---|---|
| Public | Anyone, no login needed |
| Customer | Logged-in user with role `customer` |
| Provider | Logged-in user with role `provider` |

## Error format

Every error returns a JSON object with a `message` field:

```json
{ "message": "Invalid email or password" }
```

(While running in development mode, a `stack` field with technical details is also included.)

| Status | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 400 | Invalid input |
| 401 | Not logged in, or token invalid or expired |
| 403 | Logged in, but this role is not allowed to do this |
| 404 | Resource not found (or it belongs to someone else) |
| 409 | Conflict, for example email already registered or time slot already booked |
| 500 | Server error |

---

## Health

### GET `/health`
Public. Checks that the server and database are running.

Response `200`:
```json
{ "status": "ok", "message": "Local Connect backend is working", "database": "connected", "time": "2026-12-01T10:00:00.000Z" }
```

---

## Auth

### POST `/auth/register`
Public. Creates an account.

| Field | Rules |
|---|---|
| `name` | Required, 3 to 60 characters |
| `email` | Required, valid email, must be unique |
| `phone` | Required, 10 digits starting with 6, 7, 8 or 9 |
| `password` | Required, at least 6 characters |
| `role` | `customer` (default) or `provider` |

Request:
```json
{
  "name": "Rajesh Kumar",
  "email": "rajesh@example.com",
  "phone": "9876501234",
  "password": "secret123",
  "role": "customer"
}
```

Response `201`:
```json
{
  "user": { "_id": "...", "name": "Rajesh Kumar", "email": "rajesh@example.com", "phone": "9876501234", "role": "customer", "createdAt": "..." },
  "token": "eyJhbGciOi..."
}
```

Errors: `400` invalid or missing fields, `409` email already registered.

### POST `/auth/login`
Public. Request: `{ "email": "...", "password": "..." }`

Response `200`: same shape as register (`user` and `token`).

Errors: `400` missing fields, `401` "Invalid email or password".

### GET `/auth/me`
Any logged-in user. Returns the profile of the current user.

Response `200`: `{ "user": { ... } }`

Errors: `401`.

---

## Services

### GET `/services`
Public. Lists services.

| Query | Meaning |
|---|---|
| `search` | Matches service name, description or category |
| `category` | One of the categories listed at the bottom of this file |
| `limit` | Number of results (default 50, maximum 100) |

Response `200`:
```json
{
  "services": [
    {
      "_id": "...",
      "providerId": { "_id": "...", "businessName": "Sharma Electricals", "location": "Napier Town, Jabalpur", "averageRating": 4.7, "reviewCount": 3 },
      "serviceName": "Fan and Light Fitting",
      "category": "Electrician",
      "description": "Ceiling fan, tube light and decorative light fitting.",
      "price": 199
    }
  ]
}
```

Errors: `400` invalid category.

### GET `/services/:id`
Public. Response `200`: `{ "service": { ... } }`. Errors: `400` invalid id, `404` not found.

---

## Providers (public)

### GET `/providers`
Public. Lists providers.

| Query | Meaning |
|---|---|
| `search` | Matches business name, category, description or any of the provider's service names |
| `category` | One of the categories |
| `location` | Partial match on the location text |
| `sort` | `rating` (default), `priceLow` or `priceHigh` |
| `limit` | Default 50, maximum 100 |

Response `200`:
```json
{
  "providers": [
    {
      "_id": "...",
      "userId": "...",
      "businessName": "Sharma Electricals",
      "category": "Electrician",
      "description": "...",
      "experience": 8,
      "location": "Napier Town, Jabalpur",
      "price": 350,
      "availability": "Mon - Sat, 9 AM - 7 PM",
      "profileImage": "",
      "averageRating": 4.7,
      "reviewCount": 3
    }
  ]
}
```

### GET `/providers/:id`
Public. Returns one provider together with all of their services.

Response `200`: `{ "provider": { ...provider fields, "services": [ { "_id": "...", "serviceName": "...", "category": "...", "description": "...", "price": 199 } ] } }`

Errors: `400` invalid id, `404` not found.

### GET `/providers/:id/reviews`
Public. Returns the latest 50 reviews of a provider.

Response `200`:
```json
{
  "reviews": [
    { "_id": "...", "customerName": "Anjali Mishra", "rating": 5, "comment": "Very professional.", "createdAt": "..." }
  ]
}
```

---

## Providers (provider only)

All routes in this section need a provider token. A provider can only read or change their own profile and services.

### POST `/providers`
Creates the provider's business profile. One profile per provider.

| Field | Rules |
|---|---|
| `businessName` | Required, up to 80 characters |
| `category` | Required, one of the categories |
| `description` | Required, up to 800 characters |
| `experience` | Required, 0 to 60 (years) |
| `location` | Required |
| `price` | Required, greater than 0 (starting price) |
| `availability` | Optional text |
| `profileImage` | Optional image URL |

Response `201`: `{ "provider": { ..., "services": [] } }`

Errors: `400` validation, `403` not a provider, `409` profile already exists.

### GET `/providers/me`
Returns the logged-in provider's profile with services. `404` if the profile is not created yet.

### PUT `/providers/me`
Updates any of the fields above. If the category changes, the category of all the provider's services changes too. Response `200`: `{ "provider": { ... } }`

### POST `/providers/me/services`
Adds a service to the provider's profile.

| Field | Rules |
|---|---|
| `serviceName` | Required, 3 to 80 characters |
| `description` | Optional, up to 300 characters |
| `price` | Required, greater than 0 |

The category is taken from the provider's profile. Response `201`: `{ "service": { ... } }`

### PUT `/providers/me/services/:serviceId`
Updates `serviceName`, `description` or `price`. Response `200`: `{ "service": { ... } }`. `404` if the service does not belong to this provider.

### DELETE `/providers/me/services/:serviceId`
Removes a service. Response `200`: `{ "message": "Service removed" }`. Old bookings keep their saved service name and price.

---

## Bookings

A booking has this shape:

```json
{
  "_id": "...",
  "status": "pending",
  "serviceName": "Fan and Light Fitting",
  "price": 199,
  "bookingDate": "2026-12-10T00:00:00.000Z",
  "bookingTime": "10:00 AM",
  "address": "Flat 12, Shanti Apartments, Napier Town, Jabalpur",
  "description": "Two ceiling fans need fitting.",
  "createdAt": "...",
  "provider": { "_id": "...", "businessName": "...", "category": "...", "location": "..." },
  "customer": { "_id": "...", "name": "...", "phone": "..." }
}
```

`provider` is included in the customer's list and `customer` in the provider's list.

### POST `/bookings`
Customer only. Creates a booking with status `pending`.

| Field | Rules |
|---|---|
| `providerId` | Required, id of an existing provider |
| `serviceId` | Required, must be a service of that provider |
| `bookingDate` | Required, format `YYYY-MM-DD`, today or later |
| `bookingTime` | Required, one of the time slots listed at the bottom |
| `address` | Required, at least 10 characters |
| `description` | Optional, up to 500 characters |

Response `201`: `{ "booking": { ... } }`

Errors: `400` invalid input or past date, `404` provider or service not found, `409` the provider already has an accepted booking at that date and time, or you already have a pending or accepted booking with this provider at that time.

### GET `/bookings/my`
Customer only. All bookings of the logged-in customer, newest first. Response `200`: `{ "bookings": [ ... ] }`

### PATCH `/bookings/:id/cancel`
Customer only. Cancels the customer's own `pending` or `accepted` booking. Errors: `400` booking cannot be changed from its current status, `404` not found or not yours.

### GET `/bookings/requests`
Provider only. All booking requests received by the provider. Response `200`: `{ "bookings": [ ... ] }`

### PATCH `/bookings/:id/accept`
Provider only. `pending` to `accepted`. Error `409` if the provider already has another accepted booking at the same date and time.

### PATCH `/bookings/:id/reject`
Provider only. `pending` to `rejected`.

### PATCH `/bookings/:id/status`
Provider only. Request: `{ "status": "completed" }` or `{ "status": "cancelled" }`. Works on `accepted` bookings only.

### Booking status rules

| Current status | Customer can change to | Provider can change to |
|---|---|---|
| `pending` | `cancelled` | `accepted`, `rejected` |
| `accepted` | `cancelled` | `completed`, `cancelled` |
| `completed`, `rejected`, `cancelled` | nothing (final) | nothing (final) |

---

## Reviews

### POST `/reviews`
Customer only. Adds a review for a provider.

| Field | Rules |
|---|---|
| `providerId` | Required |
| `rating` | Required, whole number from 1 to 5 |
| `comment` | Optional, up to 500 characters |

Rules: the customer must have at least one `completed` booking with that provider, and can review a provider only once.

Response `201`:
```json
{
  "review": { "_id": "...", "providerId": "...", "rating": 5, "comment": "Great work", "createdAt": "..." },
  "provider": { "averageRating": 4.8, "reviewCount": 4 }
}
```

The provider's `averageRating` and `reviewCount` are recalculated automatically.

Errors: `400` invalid rating, `403` no completed booking with this provider, `404` provider not found, `409` already reviewed.

### GET `/reviews/my`
Customer only. Reviews written by the logged-in customer. Response `200`: `{ "reviews": [ ... ] }`

---

## Reference lists

**Categories:** Electrician, Plumber, Carpenter, Mechanic, Painter, Cleaning, AC Repair, Home Repair

**Time slots:** 09:00 AM, 10:00 AM, 11:00 AM, 12:00 PM, 01:00 PM, 02:00 PM, 03:00 PM, 04:00 PM, 05:00 PM, 06:00 PM

**Booking statuses:** pending, accepted, rejected, completed, cancelled