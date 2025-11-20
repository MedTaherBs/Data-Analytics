# Traffic Accidents Analytics & API

## Overview
This project applies CRISP-DM to a traffic accidents dataset to:
1. Cluster similar accidents to surface high-risk patterns.
2. Forecast accident hotspots (time-based aggregation) and predict injury severity impacts.

## Stack
- Python, pandas, scikit-learn
- Statsmodels for time-series counts forecasting
- FastAPI for serving models
- SHAP for explainability

## API (initial skeleton)
Planned endpoints:
- GET /health
- GET /clusters/summary
- POST /predict/severity
- POST /forecast/hotspots
- POST /explain/severity

## Quick Start
```powershell
# (Optional) Create venv
python -m venv .venv
./.venv/Scripts/Activate.ps1
pip install -r requirements.txt
uvicorn src.api.main:app --reload
```

## Data Assumptions
Current CSV lacks explicit geo coordinates; hotspot forecasting will aggregate temporal patterns unless a location field is provided later (e.g., lat/long or segment id).

## Next
- EDA notebook
- Feature engineering script
- Train clustering & severity models
- Persist artifacts in `src/models/artifacts/`
