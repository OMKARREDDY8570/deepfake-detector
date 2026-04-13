# backend/app/api.py
from fastapi import APIRouter, UploadFile
router = APIRouter()

@router.post("/analyze")
async def analyze(file: UploadFile):
    # TODO: Replace with real ML detection
    # For now, return fake demo response
    return {
        "filename": file.filename,
        "verdict": "Deepfake ",
        "confidence": 0.95
    }
