# Setup Guide

## Prerequisites

- Python 3.11 or newer.
- Node.js and npm.
- MongoDB connection string.

## Backend Setup

From `backend`:

```powershell
pip install -r requirements.txt
python run.py
```

Required environment variables:

- `MONGO_URI`
- `MONGO_DB_NAME`
- `SECRET_KEY`
- `JWT_SECRET_KEY`

Optional:

- `ADMIN_REGISTRATION_CODE`

## Seed Admin User

From `backend`:

```powershell
python seed_admin_user.py
```

Default local admin:

- Email: `admin@workify.test`
- Password: `Admin123!`

## Frontend Setup

From `frontend`:

```powershell
npm install
npm run start
```

Build:

```powershell
npm run build
```

## Verification Commands

Backend syntax check:

```powershell
python -m compileall app
```

Frontend build:

```powershell
npm run build
```

