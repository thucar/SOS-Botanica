# Plan: SOS-Botanica Backend Implementation

## Goal
Implement the Python/FastAPI backend for the SOS-Botanica project to replace the current hardcoded frontend data with a persistent, scalable, and AI-capable system.

## Current Context
- **Frontend**: Existing Vite/React/TypeScript app in `/home/gemma/Repositories/SOS-Botanica/src`.
- **Backend**: Non-existent.
- **Current Progress**: Step 1 (Structure) is the immediate priority.

## Proposed Approach
We will follow the original 8-step plan, building the infrastructure from the ground up, starting with a robust Python environment and a basic FastAPI server before moving into database schemas and AI integration.

## Step-by-Step Plan

### Phase 1: Foundation (Steps 1-3)
1.  **Initialize Structure**
    - Create `backend/` directory.
    - Create `backend/requirements.txt` (FastAPI, uvicorn, sqlalchemy, pydantic, python-multipart, aiosqlite).
    - Create `backend/main.py` with basic FastAPI boilerplate and a root `/health` endpoint.
    - Create `.gitignore` for the backend (excluding `__pycache__`, `.env`, `*.db`, `uploads/`).

2.  **Database Layer (Step 2)**
    - Create `backend/database.py` using SQLAlchemy (async) for SQLite.
    - Define `Specimen` model (id, name, species, collection_date, description, image_path).
    - Define `DiagnosticHistory` model (id, specimen_id, timestamp, diagnosis_text, image_url, ai_confidence).
    - Implement initialization script to create tables on startup.

3.  **API Implementation (Step 3)**
    - Implement `GET /specimens` (list all).
    - Implement `POST /specimens` (add new).
    - Implement `GET /specimens/{id}` (detail view).

### Phase 2: Advanced Features (Steps 4-6)
4.  **Diagnostic History (Step 4)**
    - Implement `GET /specimens/{id}/history` (retrieve all diagnostic records for a plant).

5.  **Media Handling (Step 5)**
    - Create `backend/uploads/` directory.
    - Implement `POST /specimens/{id}/upload-image` (handle file upload and save to local disk).

6.  **AI Integration (Step 6)**
    - Create `backend/services/gemini_service.py`.
    - Implement logic to send plant images to the Gemini API.
    - Implement a background task (using FastAPI `BackgroundTasks`) to process the image and write the result to `DiagnosticHistory`.

### Phase 3: Integration & Deployment (Steps 7-8)
7.  **Frontend Wiring (Step 7)**
    - Update `src/api/client.ts` (or equivalent) to point to `http://localhost:8000`.
    - Update `GreenhouseIndex.tsx` and `SpecimenProfile.tsx` to fetch from the new endpoints.

8.  **Deployment (Step 8)**
    - Create a `docker-compose.yml` for the full stack (frontend + backend).
    - Create a PM2 process file for the backend.

## Files to be Created
- `backend/main.py`
- `backend/database.py`
- `backend/models.py`
- `backend/requirements.txt`
- `backend/api/routes.py`
- `backend/services/gemini_service.py`
- `backend/uploads/`
- `backend/.env`
- `backend/.gitignore`

## Verification & Testing
- **Unit Tests**: Verify SQLAlchemy models and repository patterns.
- **API Testing**: Use `pytest` and `httpx` to test CRUD endpoints.
- **Manual Testing**: Use Swagger UI (`/docs`) to manually trigger specimen creation and image uploads.

## Risks & Tradeoffs
- **Risk**: Image storage growth on local disk. 
- **Mitigation**: Implementation of a cleanup strategy or transition to S3-compatible storage in the future.
- **Tradeoff**: Using SQLite for simplicity vs. PostgreSQL for scalability. 
- **Decision**: Starting with SQLite matches the current "local lab" scope, making it easy to migrate later via SQLAlchemy.
