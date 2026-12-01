# ServEase — System Architecture and Database Design

## System Architecture

```mermaid
flowchart LR
  subgraph Client["Frontend (React + Vite)"]
    SP[Student Portal]
    RP[Registrar Portal]
    OP[OSAS Portal]
    IP[IT Portal]
  end
  subgraph API["Backend (Node.js / Express)"]
    AUTH[/api/auth/]
    REQ[/api/requests/]
    OSAS[/api/osas/]
    REG[/api/registrar/]
    IT[/api/it/]
  end
  DB[(MySQL: servease)]
  SP --> AUTH
  RP --> AUTH
  OP --> AUTH
  IP --> AUTH
  SP --> REQ
  RP --> REG
  OP --> OSAS
  IP --> IT
  AUTH --> DB
  REQ --> DB
  OSAS --> DB
  REG --> DB
  IT --> DB
```

## Authentication Flow
1. User submits ID + password to `POST /api/auth/login`.
2. Backend verifies with bcrypt and issues a JWT (8h expiry).
3. Frontend stores the token in `sessionStorage` and attaches it as `Bearer` to API calls.
4. On refresh, `AuthContext` calls `GET /api/auth/me` to rehydrate the user from the token.
5. `requireRole(...)` middleware enforces per-department access on staff routes.

## Database Design (ERD)

```mermaid
erDiagram
  USERS ||--o{ REQUESTS : "student_id"
  SERVICES ||--o{ REQUESTS : "service_id"
  REQUESTS ||--o{ REQUEST_STATUS_HISTORY : "request_id"
  REQUESTS ||--o{ REQUESTS : "parent_request_id (handoff)"
  USERS ||--o{ REQUEST_STATUS_HISTORY : "updated_by"

  USERS {
    int id PK
    varchar user_id UK
    varchar full_name
    varchar email UK
    varchar contact_number
    varchar course
    varchar year_level
    varchar password_hash
    enum role
    timestamp created_at
  }
  SERVICES {
    int id PK
    enum department
    varchar name
    varchar code
    varchar description
    tinyint is_active
  }
  REQUESTS {
    int id PK
    varchar ref UK
    enum department
    int student_id FK
    int service_id FK
    varchar academic_year
    varchar semester
    text purpose
    text additional_remarks
    enum status
    varchar assigned_staff
    text remarks
    timestamp remarks_at
    int parent_request_id FK
    text handoff_note
    timestamp created_at
    timestamp updated_at
  }
  REQUEST_STATUS_HISTORY {
    int id PK
    int request_id FK
    varchar step
    enum status
    text note
    int updated_by FK
    timestamp created_at
  }
```

## Table Structure Summary
- **users** — accounts for all roles (student, osas, registrar, it).
- **services** — catalog of requestable services per department.
- **requests** — one row per service request; `department` scopes ownership; `parent_request_id` links a forwarded (handoff) request to its source.
- **request_status_history** — audit trail of status changes per request.

## Cross-Department Data Flow
A request may be forwarded from one department to another. The source request is marked
`Processing` with a handoff note, and a new linked request is created in the target department
with `parent_request_id` pointing back to the source. Both departments and the student can view
the linked requests.