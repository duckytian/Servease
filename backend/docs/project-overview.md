# ServEase — Project Overview

## Project Title
**ServEase (Service + Ease): Student Service Request and Department Management System**

## Background
Students in a school must interact with several departments (Registrar, Student Affairs/OSAS,
and IT) to request documents, report issues, and access services. Traditionally these requests
are handled manually or through disconnected channels, causing delays, lost paperwork, and poor
visibility of status. ServEase provides a single web-based platform where students submit,
track, and manage service requests, while department staff review, update, and coordinate them.

## Objectives
1. Provide a centralized platform for students to submit service requests to the Registrar,
   Student Affairs (OSAS), and IT Department.
2. Allow department staff to review, update, and track the status of requests with remarks.
3. Show students the current status and staff remarks of their requests in real time.
4. Enable information to move between departments (cross-department handoff) so departments
   can coordinate on a single request.
5. Enforce role-based access so each department only manages its own requests.

## Scope
**In scope:**
- Student, Registrar, OSAS, and IT user roles with separate dashboards.
- Service request submission for the services of each department.
- Status tracking (Pending, Processing, Completed, Rejected) with staff remarks.
- Cross-department forwarding of a request, creating a linked request in the target department.
- Search and filter of requests by student ID, reference number, type, and status.

**Out of scope:**
- Payment processing, grading, and academic record modification.
- Email/SMS notifications (status is visible in-app).
- File uploads and document generation (out of current version).