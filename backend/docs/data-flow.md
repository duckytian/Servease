# ServEase — Step-by-Step Data Flow

## 1. Student submits a request
1. Student logs in (`POST /api/auth/login`) → receives JWT.
2. Student selects a department and service, fills the form, submits.
3. Frontend calls `POST /api/requests` with `{ department, type, purpose, ... }`.
4. Backend resolves the service, inserts a `requests` row (status `Pending`) and a
   `request_status_history` row ("Request Submitted").
5. Response returns the shaped request; student sees the confirmation and the new entry in
   "My Requests".

## 2. Department staff reviews and updates
1. Staff logs in with a department account.
2. Dashboard calls `GET /api/{department}/summary` and `GET /api/{department}/requests`.
3. Staff opens a request, updates status (Pending/Processing/Completed/Rejected) with remarks
   and assigned staff via `PATCH /api/{department}/requests/:ref/status`.
4. Backend updates the request and appends a history entry.
5. Student's "My Requests" (polled every 15s) reflects the new status and remarks.

## 3. Search and filter
1. Staff types a student ID, name, or reference number in the search box.
2. Client filters the loaded list by search query, service type, and status.
3. Results update instantly; pagination controls page size.

## 4. Cross-department handoff (multiple departments)
1. Staff in Department A opens a request and clicks **Forward**.
2. Staff selects target department (and optional target service) and writes a handoff note.
3. Frontend calls `POST /api/{sourceDept}/requests/:ref/forward`.
4. Backend:
   - marks the source request `Processing` with the handoff note;
   - creates a new `Pending` request in the target department with `parent_request_id` = source id;
   - adds history entries to both requests.
5. Target department sees the forwarded request in its dashboard; the student sees both the
   original and the linked request.
6. When the target department completes its request, the linkage (`parentRef` / `forwardedFrom`)
   remains visible in both dashboards.

## 5. Session restore on refresh
1. On app load, if a token exists in `sessionStorage`, `AuthContext` calls `GET /api/auth/me`.
2. On success the user is restored; on failure the session is cleared.