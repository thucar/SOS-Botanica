# SOS-Botanica

An AI-powered botanical laboratory and specimen management system built for automated health monitoring and diagnostic archiving. 

SOS-Botanica uses a FastAPI backend, a React (Vite) frontend, and integrates with Ollama for local, private AI-driven specimen analysis (including image processing and diagnostic text generation).

## Core Features
- **Greenhouse Index:** A real-time dashboard of all registered specimens, showing health status (Optimal, Critical, Marginal).
- **Specimen Profiles:** Detailed views for individual plants, including growth history, location, and acquisition data.
 
- **AI-Driven Diagnostics:** Upload images of plants to trigger local LLM/Vision analysis for disease and health assessment.
- **Visual Archive:** A chronological record of all historical diagnostic logs and image snapshots for long-term tracking.
- **Diagnostic Terminal:** A system-wide interface for monitoring laboratory environment status and laboratory logs.

## Tech Stack
- **Frontend:** React (TypeScript), Vite, Tailwind CSS, Lucide Icons, Motion (Framer Motion).
- **Backend:** FastAPI (Python), SQLAlchemy (Async), SQLite, Pydantic.
- **AI/ML:** Ollama (local inference for vision and text analysis).
- **API Strategy:** RESTful architecture using Axios for client-side communication.

## Local Development Setup

### Prerequisites
- **Node.js** (for frontend)
- **Python 3.10+** (for backend)
- **Ollama** (for local AI models)

### 1. Backend Setup
1. Navigate to the backend directory:
   `cd backend`
2. Create and activate a virtual environment:
   `python -m venv venv && source venv/bin/activate`
3. Install dependencies:
   `pip install -r requirements.txt`
4. Start the server:
   `uvicorn main:app --reload --host 0.0.0.0 --port 8000`

### 2. Frontend Setup
1. Navigate to the project root:
   `cd /home/gemma/Repositories/SOS-Botanica`
2. Install dependencies:
   `npm install`
3. Start the development server:
   `npm run dev`
   (The app will be accessible at `http://localhost:3000`)

## Architecture
The system follows a decoupled architecture where the React frontend communicates with the FastAPI backend via a standardized REST API. All heavy AI processing (image analysis and diagnostic text generation) is performed locally via Ollama to ensure data privacy and reduced latency.

## Project Structure
- `backend/`: FastAPI implementation, models, services, and routes.
- `src/`: React TypeScript source code.
- `src/components/`: Reusable UI components (Sidebar, Index, Profile, Archive).
- `src/api.ts`: Centralized API client using Axios.
- `src/App.tsx`: Main application entry point and view orchestrator.
