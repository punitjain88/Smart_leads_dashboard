# Smart Leads Dashboard — API Documentation

Base URL: `http://localhost:5000/api`

All protected endpoints require the header:
```
Authorization: Bearer <token>
```

---

## Authentication

### Register User
```
POST /auth/register
```

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "sales"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "sales"
    },
    "token": "eyJhbG..."
  }
}
```

### Login
```
POST /auth/login
```

**Body:**
```json
{
  "email": "admin@smartleads.com",
  "password": "admin123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": "...", "name": "...", "email": "...", "role": "admin" },
    "token": "eyJhbG..."
  }
}
```

### Get Profile
```
GET /auth/profile
```
🔒 Protected

**Response (200):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "id": "...",
    "name": "Admin User",
    "email": "admin@smartleads.com",
    "role": "admin"
  }
}
```

---

## Leads

### Get All Leads (with filters & pagination)
```
GET /leads
```
🔒 Protected

**Query Parameters:**

| Param    | Type   | Description                              |
|----------|--------|------------------------------------------|
| page     | number | Page number (default: 1)                 |
| limit    | number | Records per page (default: 10, max: 100) |
| status   | string | New, Contacted, Qualified, Lost          |
| source   | string | Website, Instagram, Referral             |
| search   | string | Search by name or email                  |
| sort     | string | latest or oldest                         |

**Example:**
```
GET /leads?status=Qualified&source=Instagram&search=Rahul&sort=latest&page=1
```

**Response (200):**
```json
{
  "success": true,
  "message": "Leads retrieved successfully",
  "data": [ ... ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### Get Single Lead
```
GET /leads/:id
```
🔒 Protected

### Create Lead
```
POST /leads
```
🔒 Protected

**Body:**
```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "status": "New",
  "source": "Instagram"
}
```

### Update Lead
```
PUT /leads/:id
```
🔒 Protected

**Body:** (all fields optional)
```json
{
  "name": "Updated Name",
  "status": "Qualified"
}
```

### Delete Lead
```
DELETE /leads/:id
```
🔒 Protected | 👑 Admin only

### Export Leads as CSV
```
GET /leads/export/csv
```
🔒 Protected

Supports same query filters as list endpoint (status, source, search, sort).

Returns a CSV file download.

---

## Health Check
```
GET /api/health
```

**Response (200):**
```json
{
  "success": true,
  "message": "Smart Leads API is running",
  "timestamp": "2026-05-30T12:00:00.000Z"
}
```

---

## Error Response Format

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Please provide a valid email" }
  ]
}
```

## Status Codes

| Code | Meaning                    |
|------|----------------------------|
| 200  | Success                    |
| 201  | Created                    |
| 400  | Validation error           |
| 401  | Unauthorized               |
| 403  | Forbidden (RBAC)           |
| 404  | Not found                  |
| 409  | Conflict (duplicate email) |
| 500  | Internal server error      |

## Role-Based Access Control

| Action        | Admin | Sales |
|---------------|-------|-------|
| View leads    | ✅    | ✅    |
| Create lead   | ✅    | ✅    |
| Update lead   | ✅    | ✅    |
| Delete lead   | ✅    | ❌    |
| Export CSV    | ✅    | ✅    |
