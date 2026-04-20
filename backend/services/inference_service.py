import httpx
import os
import base64
from fastapi import HTTPException
from dotenv import load_dotenv

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "..", ".env"))

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
DEFAULT_MODEL = os.getenv("DEFAULT_INFERENCE_MODEL", "moondream")

async def analyze_image_with_ollama(image_path: str) -> dict:
    """
    Sends an image to a local Ollama instance for visual analysis.
    Returns a dictionary containing the diagnosis text and confidence.
    """
    if not os.path.exists(image_path):
        raise HTTPException(status_code=404, detail="Image file not found on server")

    # Read image and encode to base64
    try:
        with open(image_path, "rb") as image_file:
            image_data = base64.b64encode(image_file.read()).decode('utf-8')
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to read image: {str(e)}")

    prompt = (
        "You are a botanical expert. Analyze this plant image. "
        "Identify any visible signs of disease, pests, or nutrient deficiencies. "
        "Provide a brief, clear diagnosis and a confidence score between 0 and 1. "
        "Format your response as valid JSON: {\"diagnosis\": \"...\", \"confidence\": 0.9}"
    )

    payload = {
        "model": DEFAULT_MODEL,
        "prompt": prompt,
        "stream": False,
        "images": [image_data]
    }

    async with httpx.AsyncClient(timeout=60.0) as client:
        try:
            response = await client.post(f"{OLLAMA_URL}/api/generate", json=payload)
            response.raise_for_status()
            result = response.json()
            
            # The 'response' field contains the model's text output
            raw_text = result.get("response", "")
            
            # In a real production scenario, we'd use a regex or a JSON parser 
            # to extract the actual JSON object from the model's text.
            # For now, we'll assume the model follows instructions.
            import json
            # Simple extraction logic: find the first '{' and last '}'
            start_idx = raw_text.find("{")
            end_idx = raw_text.rfind("}")
            
            if start_idx != -1 and end_idx != -1:
                json_str = raw_text[start_idx:end_idx+1]
                analysis = json.loads(json_str)
                return {
                    "diagnosis_text": analysis.get("diagnosis", "No diagnosis provided."),
                    "ai_confidence": analysis.get("confidence", 0.0)
                }
            else:
                return {
                    "diagnosis_text": raw_text.strip(),
                    "ai_confidence": 0.0
                }

        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=f"Ollama error: {e.response.text}")
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Inference service error: {str(e)}")
