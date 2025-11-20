# Traffic Accidents Analytics API - Quick Start

## Train Models First

Before using the API, train the models:

```powershell
python -m src.models.train
```

This will:
- Train the severity prediction model
- Train the clustering model  
- Generate all metrics (confusion matrix, F1, precision, recall, ROC curves)
- Calculate correlation matrix
- Extract feature importance
- Save everything to `src/models/artifacts/`

## Start API Server

```powershell
uvicorn src.api.main:app --reload
```

## API Endpoints

### Health & Status
- `GET /health` - Check API and model status
- `GET /metrics/descriptions` - Get tooltip descriptions for all metrics

### Model Metrics
- `GET /metrics/severity` - Get severity model performance metrics
  - Train/test accuracy, precision, recall, F1
  - Confusion matrix
  - True/false positives/negatives
  - Per-class metrics
  - ROC curves with AUC

- `GET /metrics/clustering` - Get clustering analysis results
  - Silhouette score
  - Cluster sizes and distributions
  - Top features per cluster

### Data Insights
- `GET /data/correlation` - Get correlation matrix for numeric features
- `GET /data/feature-importance` - Get top 30 important features

### Predictions
- `GET /samples/test` - Get 5 pre-made test samples
- `POST /predict/severity` - Predict severity for accident parameters

### Interactive Docs
Visit `http://127.0.0.1:8000/docs` for Swagger UI

## Sample Request

```json
{
  "traffic_control_device": "TRAFFIC SIGNAL",
  "weather_condition": "RAIN",
  "lighting_condition": "DARKNESS, LIGHTED ROAD",
  "first_crash_type": "REAR END",
  "trafficway_type": "FOUR WAY",
  "alignment": "STRAIGHT AND LEVEL",
  "roadway_surface_cond": "WET",
  "road_defect": "NO DEFECTS",
  "crash_type": "INJURY AND / OR TOW DUE TO CRASH",
  "intersection_related_i": "Y",
  "prim_contributory_cause": "FOLLOWING TOO CLOSELY",
  "injuries_total": 2.0,
  "injuries_fatal": 0.0,
  "injuries_incapacitating": 1.0,
  "injuries_non_incapacitating": 1.0,
  "injuries_reported_not_evident": 0.0,
  "injuries_no_indication": 0.0,
  "num_units": 3.0,
  "crash_hour": 22,
  "crash_day_of_week": 5,
  "crash_month": 11
}
```

## Frontend Integration

The API includes CORS middleware and is ready for frontend integration. All endpoints return JSON with:
- Metric descriptions for tooltips
- Properly formatted confusion matrices
- ROC curve data (FPR, TPR, AUC per class)
- Feature importance rankings
- Correlation matrix
- Sample test cases

## Testing in PowerShell

```powershell
# Health check
Invoke-WebRequest http://127.0.0.1:8000/health | ConvertFrom-Json

# Get metrics
Invoke-WebRequest http://127.0.0.1:8000/metrics/severity | ConvertFrom-Json

# Get test samples
Invoke-WebRequest http://127.0.0.1:8000/samples/test | ConvertFrom-Json
```
