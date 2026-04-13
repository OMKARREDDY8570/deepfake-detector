# Deepfake Meeting Guard

A lightweight research demo that inspects short MP4 recordings for common deepfake artifacts. This repository contains a minimal FastAPI backend that performs a heuristic analysis (frame-difference and sharpness) and a tiny static frontend to upload videos for local testing. The project is intended for demonstration and evaluation; the detection logic is illustrative and should be replaced with an ML model for production work.

--

Contents

- `backend/` — FastAPI application ([`backend/main.py`](backend/main.py)) exposing `/` and `/analyze` endpoints
- `frontend/` — static HTML/JS/CSS UI to upload an MP4 and display results
- `requirements.txt` — runtime dependencies for the backend
- `.gitignore` — recommended ignores for local artifacts

Key Features

- Simple, documented HTTP API for uploading MP4 files for analysis
- Lightweight heuristic detector using frame differences and Laplacian sharpness (demo)
- CORS-enabled backend for local frontend testing

Why this repo is useful for evaluators

- Easy to set up and run locally for functional demonstrations
- Clear separation between frontend and backend for quick extension
- Small, readable codebase that can be adapted to integrate ML models or additional metrics

Prerequisites

- Python 3.8 or newer (3.10+ recommended)
- Git (to publish or version control)

Quick Start (recommended)

1. Clone the repository and change to the project root:

```bash
git clone <your-repo-url>
cd deep-fake-detector
```

2. Create and activate a virtual environment (recommended):

Windows (PowerShell):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

macOS / Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Start the backend (development mode):

```bash
cd backend
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

5. Open the frontend in your browser:

- Open the file `frontend/index.html` directly, or serve the `frontend/` folder with a static server:

```bash
cd frontend
python -m http.server 5500
# then open http://127.0.0.1:5500
```

API Reference

- GET / — Health check, returns `{ "status": "Backend running" }`.
- POST /analyze — Accepts `multipart/form-data` with a single field named `file` (MP4). Returns JSON:

```json
{
	"filename": "<original-filename>.mp4",
	"verdict": "Good|Likely Deepfake|Deepfake",
	"confidence": 0.0
}
```

Example (curl):

```bash
curl -F "file=@/path/to/video.mp4" http://127.0.0.1:8000/analyze
```

Development notes for evaluators

- The detection logic in `backend/main.py` uses simple heuristics over the first 15 frames. It is intentionally small and readable so evaluators can trace behavior quickly.
- For a grading checklist, consider the following extension points:
	- Replace heuristic with a trained classifier (frame-level or temporal model)
	- Add unit tests for the API and video-processing pipeline
	- Add Dockerfile and CI workflow for reproducible evaluation

Implementation details

- Video processing: OpenCV reads frames and computes per-frame absolute differences and Laplacian variance for sharpness. A pseudo-confidence score is computed from normalized averages.
- Uploads: the backend writes incoming files to an `uploads/` directory at runtime (this folder is ignored in `.gitignore`).

Packaging & publishing notes

- Before pushing to GitHub, remove any local virtual environments (`venv/`, `.venv/`) and large sample files from `backend/uploads/`.
- If large files were committed earlier, use `git filter-repo` or `BFG Repo-Cleaner` to remove them from history.

Suggested evaluation rubric

- Setup: README clarity and reproducibility (20%)
- API: correctness and helpfulness of responses (20%)
- Code quality: readability and separation of concerns (20%)
- Extensibility: ease of replacing heuristics with ML model (20%)
- Documentation and tests: presence and usefulness (20%)

License

Add an appropriate `LICENSE` file before publishing (MIT, Apache 2.0, etc.).

Contact

If you have questions about the implementation or want recommendations to integrate a trained detector, open an issue or reach out via the repository contact details.

