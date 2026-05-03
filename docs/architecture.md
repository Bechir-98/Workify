# Architecture Overview

## Stack

- Frontend: Ionic with Angular.
- Backend: Flask REST API.
- Database: MongoDB.
- Realtime: Flask-SocketIO for chat events.
- File handling: backend upload endpoints for profile photos, CVs, and portfolio images.

## Frontend Structure

- `frontend/src/app/pages`: Ionic pages grouped by feature.
- `frontend/src/app/services/api`: Angular services for backend APIs.
- `frontend/src/app/guards`: route guards for authenticated and role-restricted pages.
- `frontend/src/app/components`: shared UI components.

## Backend Structure

- `backend/app/routes`: Flask blueprints grouped by feature.
- `backend/app/services`: business logic and serialization.
- `backend/app/models`: MongoDB collection access.
- `backend/app/utils`: helpers for uploads and media URLs.
- `backend/app/socket_events.py`: realtime messaging events.

## Main Flows

### Authentication

Users register or log in through `/api/auth`. JWT tokens are stored by the frontend and sent as bearer tokens for protected API calls.

Roles:

- `freelancer`
- `client`
- `admin`

Admin registration is protected by `ADMIN_REGISTRATION_CODE`. The recommended local setup path is `backend/seed_admin_user.py`.

### Freelancer Review

Freelancer profiles use a separate `profile_status` lifecycle:

- `draft`
- `pending`
- `approved`
- `rejected`

When a freelancer completes profile setup, the profile becomes `pending` and enters the admin verification queue.

### Gigs

Freelancers create gigs. Gigs start as `pending` and become public only after admin approval.

### Offers And Proposals

Clients publish offers/projects with budget, deadline, category, and tags. Freelancers browse open offers and submit proposals linked to `offer_id`.

### Store

Users submit digital products with title, description, price, category, version, license, preview URL, and file URL. Products require admin approval before appearing in the public store.

### Admin

Admin pages cover:

- freelancer profile validation
- gig validation
- product validation
- reports moderation
- user management
- category/tag management

