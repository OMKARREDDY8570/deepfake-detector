from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import cv2
import shutil
import os
import numpy as np

app = FastAPI(title="Deepfake Meeting Guard API")

# Allow frontend to talk to backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # OK for local student project
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def classify(confidence: float) -> str:
    if confidence < 0.35:
        return "Good"
    elif confidence < 0.70:
        return "Likely Deepfake"
    else:
        return "Deepfake"

@app.post("/analyze")
async def analyze_video(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".mp4"):
        raise HTTPException(status_code=400, detail="Only MP4 files are allowed")

    file_path = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    cap = cv2.VideoCapture(file_path)

    frame_diffs = []
    sharpness_scores = []

    ret, prev_frame = cap.read()
    count = 0

    while ret and count < 15:
        gray_prev = cv2.cvtColor(prev_frame, cv2.COLOR_BGR2GRAY)

        ret, frame = cap.read()
        if not ret:
            break

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        # Frame difference
        diff = cv2.absdiff(gray_prev, gray)
        frame_diffs.append(np.mean(diff))

        # Sharpness (Laplacian variance)
        sharpness = cv2.Laplacian(gray, cv2.CV_64F).var()
        sharpness_scores.append(sharpness)

        prev_frame = frame
        count += 1

    cap.release()

    if not frame_diffs:
        raise HTTPException(status_code=400, detail="Could not process video")

    avg_diff = np.mean(frame_diffs)
    avg_sharpness = np.mean(sharpness_scores)

    # Normalize to pseudo confidence score
    confidence = float(
        min(1.0, (avg_diff / 50 + avg_sharpness / 1000) / 2)
    )

    verdict = classify(confidence)

    return {
        "filename": file.filename,
        "verdict": verdict,
        "confidence": round(confidence, 2)
    }

@app.get("/")
def root():
    return {"status": "Backend running"}
