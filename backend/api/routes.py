from fastapi import FastAPI, Depends, HTTPException, File, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from typing import List
from .database import engine, AsyncSessionLocal, init_db
from .models import Specimen, DiagnosticHistory
from pydantic import BaseModel
from datetime import datetime
import os
import shutil
import uuid

# Pydantic models for request validation
class SpecimenCreate(BaseModel):
    name: str
    species: str = None
    description: str = None

app = FastAPI(title="SOS-Botanica API")

@app.on_event("startup")
async def startup_event():
    await init_db()

@app.get("/health")
async def health_check():
    return {"status": "healthy", "project": "SOS-Botanica"}

# Dependency to get DB session
async def get_db():
    async with AsyncSessionLocal() as session:
        yield session

@app.get("/specimens", response_model=List[dict])
async def get_specimens(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Specimen))
    specimens = result.scalars().all()
    return [
        {
            "id": s.id,
            "name": s.name,
            "species": s.species,
            "collection_date": s.collection_date.isoformat(),
            "description": s.description,
            "image_path": s.image_path
        }
        for s in specimens
    ]

@app.post("/specimens", response_model=dict, status_code=201)
async def create_specimen(specimen_data: SpecimenCreate, db: AsyncSession = Depends(get_db)):
    new_specimen = Specimen(
        name=specimen_data.name,
        species=specimen_data.species,
        description=specimen_data.description
    )
    db.add(new_specimen)
    await db.commit()
    await db.refresh(new_specimen)
    return {
        "id": new_specimen.id,
        "name": new_specimen.name,
        "species": new_specimen.species,
        "collection_date": new_specimen.collection_date.isoformat(),
        "description": new_specimen.description,
        "image_path": new_specimen.image_path
    }

@app.get("/specimens/{specimen_id}", response_model=dict)
async def get_specimen(specimen_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Specimen)
        .where(Specimen.id == specimen_id)
        .options(selectinload(Specimen.history))
    )
    specimen = result.scalar_one_or_none()
    if not specimen:
        raise HTTPException(status_code=404, detail="Specimen not found")
    
    return {
        "id": specimen.id,
        "name": specimen.name,
        "species": specimen.species,
        "collection_date": specimen.collection_date.isoformat(),
        "description": specimen.description,
        "image_path": specimen.image_path,
        "history": [
            {
                "id": h.id,
                "timestamp": h.timestamp.isoformat(),
                "diagnosis_text": h.diagnosis_text,
                "ai_confidence": h.ai_confidence
            }
            for h in specimen.history
        ]
    }

@app.get("/specimens/{specimen_id}/history", response_model=List[dict])
async def get_specimen_history(specimen_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(DiagnosticHistory)
        .where(DiagnosticHistory.specimen_id == specimen_id)
        .order_by(DiagnosticHistory.timestamp.desc())
    )
    history = result.scalars().all()
    return [
        {
            "id": h.id,
            "timestamp": h.timestamp.isoformat(),
            "diagnosis_text": h.diagnosis_text,
            "image_url": h.image_url,
            "ai_confidence": h.ai_confidence
        }
        for h in history
    ]

@app.post("/specimens/{specimen_id}/upload-image", response_model=dict)
async def upload_specimen_image(specimen_id: int, file: UploadFile = File(...), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Specimen).where(Specimen.id == specimen_id))
    specimen = result.scalar_one_or_none()
    if not specimen:
        raise HTTPException(status_code=404, detail="Specimen not found")

    # Create a unique filename to avoid collisions
    extension = os.path.splitext(file.filename)[1]
    filename = f"{uuid.uuid4()}{extension}"
    
    # Get UPLOAD_DIR from environment or default
    upload_dir = os.getenv("UPLOAD_DIR", "backend/uploads")
    
    if not os.path.exists(upload_dir):
        os.makedirs(upload_dir)

    file_path = os.path.join(upload_dir, filename)

    # Save the file to the local filesystem
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Trigger AI Analysis
    from .services.inference_service import analyze_image_with_ollama
    analysis_result = await analyze_image_with_ollama(file_path)
    
    # Create history entry
    new_history = DiagnosticHistory(
        specimen_id=specimen.id,
        diagnosis_text=analysis_result["diagnosis_text"],
        ai_confidence=float(analysis_result["ai_confidence"]),
        image_url=file_path
    )
    db.add(new_history)

    # Update the database with the new path
    specimen.image_path = file_path
    await db.commit()
    await db.refresh(specimen)

    return {
        "id": specimen.id,
        "name": specimen.name,
        "image_path": specimen.image_path,
        "analysis": analysis_result
    }
