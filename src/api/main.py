from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from typing import List, Dict, Any, Optional
import pandas as pd
import joblib
import os
from src.config import MODEL_ARTIFACT_DIR, SEVERITY_MODEL_FILE
from src.models.severity_model import SeverityModel
from src.processing.preprocess import CATEGORICAL_COLUMNS, NUMERIC_INJURY_COLS

app = FastAPI(
    title="Traffic Accidents Analytics API",
    version="1.0.0",
    description="API for traffic accident severity prediction and clustering analysis"
)

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SeverityRequest(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    traffic_control_device: str = Field(..., description="Traffic control device type")
    weather_condition: str = Field(..., description="Weather condition")
    lighting_condition: str = Field(..., description="Lighting condition")
    first_crash_type: str = Field(..., description="First crash type")
    trafficway_type: str = Field(..., description="Trafficway type")
    alignment: str = Field(..., description="Road alignment")
    roadway_surface_cond: str = Field(..., description="Roadway surface condition")
    road_defect: str = Field(..., description="Road defect")
    crash_type: str = Field(..., description="Crash type")
    intersection_related_i: str = Field(..., description="Intersection related (Y/N)")
    prim_contributory_cause: str = Field(..., description="Primary contributory cause")
    num_units: float = Field(1, description="Number of units involved")
    crash_hour: int = Field(..., ge=0, le=23, description="Hour of crash (0-23)")
    crash_day_of_week: int = Field(..., ge=0, le=6, description="Day of week (0-6)")
    crash_month: int = Field(..., ge=1, le=12, description="Month (1-12)")

class SeverityPrediction(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    severity_label: int = Field(..., description="Predicted severity (0-3)")
    severity_name: str = Field(..., description="Severity label name")
    confidence: float = Field(..., description="Prediction confidence")
    probabilities: Dict[str, float] = Field(..., description="Class probabilities")


# Severity label mappings
SEVERITY_LABELS = {
    0: "No Indication of Injury",
    1: "Reported, Not Evident",
    2: "Non-incapacitating Injury",
    3: "Incapacitating Injury"
}

# Metric descriptions for tooltips
METRIC_DESCRIPTIONS = {
    "accuracy": "The ratio of correctly predicted instances to total instances. Measures overall model performance.",
    "precision": "The ratio of true positives to all positive predictions. High precision means few false alarms.",
    "recall": "The ratio of true positives to all actual positives. High recall means few missed cases.",
    "f1_score": "The harmonic mean of precision and recall. Balances both metrics for overall performance.",
    "true_positives": "Correctly predicted positive cases. The model correctly identified these accidents.",
    "true_negatives": "Correctly predicted negative cases. The model correctly identified these as non-severe.",
    "false_positives": "Incorrectly predicted as positive. The model over-estimated severity (Type I error).",
    "false_negatives": "Incorrectly predicted as negative. The model under-estimated severity (Type II error).",
    "roc_auc": "Area Under the ROC Curve. Measures classifier's ability to distinguish between classes. Higher is better (max 1.0).",
    "silhouette_score": "Measures how similar objects are to their own cluster vs other clusters. Range: -1 to 1, higher is better.",
    "confusion_matrix": "Table showing actual vs predicted classifications. Diagonal elements are correct predictions."
}

# Load trained models and metrics
_severity_model = None
_severity_metrics = None
_cluster_metrics = None
_correlation_matrix = None
_feature_importance = None

def load_models():
    """Load all trained models and metrics"""
    global _severity_model, _severity_metrics, _cluster_metrics, _correlation_matrix, _feature_importance
    
    print("=" * 50)
    print("LOADING MODELS AND METRICS...")
    
    try:
        if os.path.exists(SEVERITY_MODEL_FILE):
            print(f"✓ Found severity model at: {SEVERITY_MODEL_FILE}")
            _severity_model = SeverityModel()
            _severity_model.load()
            print("✓ Severity model loaded successfully")
        else:
            print(f"✗ Severity model NOT found at: {SEVERITY_MODEL_FILE}")
        
        metrics_file = MODEL_ARTIFACT_DIR / "severity_metrics.joblib"
        if os.path.exists(metrics_file):
            _severity_metrics = joblib.load(metrics_file)
            print(f"✓ Severity metrics loaded")
        
        cluster_file = MODEL_ARTIFACT_DIR / "cluster_metrics.joblib"
        if os.path.exists(cluster_file):
            _cluster_metrics = joblib.load(cluster_file)
            print(f"✓ Cluster metrics loaded")
        
        corr_file = MODEL_ARTIFACT_DIR / "correlation_matrix.joblib"
        if os.path.exists(corr_file):
            _correlation_matrix = joblib.load(corr_file)
            print(f"✓ Correlation matrix loaded")
        
        feat_file = MODEL_ARTIFACT_DIR / "feature_importance.joblib"
        if os.path.exists(feat_file):
            _feature_importance = joblib.load(feat_file)
            print(f"✓ Feature importance loaded")
        
        print("=" * 50)
        print("ALL MODELS AND METRICS LOADED - READY TO SERVE!")
        print("=" * 50)
            
    except Exception as e:
        print(f"✗ ERROR: Could not load some models/metrics: {e}")
        import traceback
        traceback.print_exc()

# Load models when module is imported
load_models()

@app.get("/health")
def health():
    """Health check endpoint"""
    models_loaded = {
        "severity_model": _severity_model is not None,
        "severity_metrics": _severity_metrics is not None,
        "cluster_metrics": _cluster_metrics is not None,
        "correlation_matrix": _correlation_matrix is not None,
        "feature_importance": _feature_importance is not None
    }
    return {
        "status": "ok",
        "models_loaded": models_loaded,
        "message": "Run python src/models/train.py if models are not loaded"
    }

@app.get("/metrics/descriptions")
def get_metric_descriptions():
    """Get descriptions for all metrics"""
    return METRIC_DESCRIPTIONS

@app.get("/metrics/severity")
def get_severity_metrics():
    """Get severity model metrics"""
    if _severity_metrics is None:
        raise HTTPException(status_code=404, detail="Metrics not found. Please train the model first.")
    return _severity_metrics

@app.get("/metrics/clustering")
def get_cluster_metrics():
    """Get clustering metrics"""
    if _cluster_metrics is None:
        raise HTTPException(status_code=404, detail="Cluster metrics not found. Please train the model first.")
    return _cluster_metrics

@app.get("/data/correlation")
def get_correlation_matrix():
    """Get correlation matrix for features"""
    if _correlation_matrix is None:
        raise HTTPException(status_code=404, detail="Correlation matrix not found. Please train the model first.")
    return _correlation_matrix

@app.get("/data/feature-importance")
def get_feature_importance():
    """Get feature importance from severity model"""
    if _feature_importance is None:
        raise HTTPException(status_code=404, detail="Feature importance not found. Please train the model first.")
    return {"features": _feature_importance}

@app.get("/samples/test")
def get_test_samples():
    """Get sample test cases for prediction"""
    samples = [
        {
            "name": "Rainy Night Rear-End Collision",
            "description": "High-risk scenario: rainy conditions at night with poor visibility",
            "data": {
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
                "num_units": 3,
                "crash_hour": 22,
                "crash_day_of_week": 5,
                "crash_month": 11
            }
        },
        {
            "name": "Clear Day Minor Fender Bender",
            "description": "Low-risk scenario: clear weather, good visibility, minor collision",
            "data": {
                "traffic_control_device": "STOP SIGN/FLASHER",
                "weather_condition": "CLEAR",
                "lighting_condition": "DAYLIGHT",
                "first_crash_type": "TURNING",
                "trafficway_type": "T-INTERSECTION",
                "alignment": "STRAIGHT AND LEVEL",
                "roadway_surface_cond": "DRY",
                "road_defect": "NO DEFECTS",
                "crash_type": "NO INJURY / DRIVE AWAY",
                "intersection_related_i": "Y",
                "prim_contributory_cause": "IMPROPER TURNING/NO SIGNAL",
                "num_units": 2,
                "crash_hour": 14,
                "crash_day_of_week": 2,
                "crash_month": 6
            }
        },
        {
            "name": "Snow Storm Head-On Collision",
            "description": "Very high-risk: snow, poor visibility, dangerous crash type",
            "data": {
                "traffic_control_device": "NO CONTROLS",
                "weather_condition": "SNOW",
                "lighting_condition": "DUSK",
                "first_crash_type": "HEAD ON",
                "trafficway_type": "NOT DIVIDED",
                "alignment": "CURVE, LEVEL",
                "roadway_surface_cond": "SNOW OR SLUSH",
                "road_defect": "NO DEFECTS",
                "crash_type": "INJURY AND / OR TOW DUE TO CRASH",
                "intersection_related_i": "N",
                "prim_contributory_cause": "DRIVING TOO FAST FOR CONDITIONS",
                "num_units": 2,
                "crash_hour": 18,
                "crash_day_of_week": 1,
                "crash_month": 1
            }
        }
    ]
    return {"samples": samples}

@app.post("/predict/severity", response_model=SeverityPrediction)
def predict_severity(item: SeverityRequest):
    """Predict severity for given accident parameters"""
    if _severity_model is None:
        raise HTTPException(status_code=503, detail="Model not loaded. Please train the model first.")
    
    # Convert request to DataFrame
    single_df = pd.DataFrame([item.model_dump()])
    
    # Predict
    pred = int(_severity_model.predict(single_df)[0])
    proba = _severity_model.predict_proba(single_df)[0]
    
    # Format probabilities
    prob_dict = {SEVERITY_LABELS[i]: float(proba[i]) for i in range(len(proba))}
    
    return {
        "severity_label": pred,
        "severity_name": SEVERITY_LABELS[pred],
        "confidence": float(proba[pred]),
        "probabilities": prob_dict
    }


@app.get("/clusters/summary")
def get_clusters_summary(sample: int = 5000, n_clusters: int = 8):
    """Run clustering on a sample of data and return summary statistics"""
    from src.processing.preprocess import load_raw, prepare_for_clustering, CATEGORICAL_COLUMNS
    from src.models.cluster_model import ClusterModel
    from sklearn.metrics import silhouette_score
    
    try:
        # Load and prepare data
        df = load_raw()
        
        # Sample the data
        if sample < len(df):
            df_sample = df.sample(n=sample, random_state=42)
        else:
            df_sample = df
        
        # Prepare for clustering
        X_orig, X_cluster = prepare_for_clustering(df_sample)
        
        # Run clustering
        model = ClusterModel(n_clusters=n_clusters)
        metrics = model.fit(X_cluster)
        labels = model.predict(X_cluster)
        
        # Calculate cluster statistics
        cluster_sizes = pd.Series(labels).value_counts().sort_index().to_dict()
        
        # Create cluster profiles
        cluster_profiles = []
        for cluster_id in range(n_clusters):
            cluster_size = cluster_sizes.get(cluster_id, 0)
            profile = {
                "cluster_id": int(cluster_id),
                "size": int(cluster_size),
                "percentage": float(cluster_size / len(labels) * 100)
            }
            cluster_profiles.append(profile)
        
        return {
            "n_clusters": n_clusters,
            "sample_size": len(X_cluster),
            "silhouette_score": float(metrics.silhouette),
            "cluster_profiles": cluster_profiles,
            "features_used": CATEGORICAL_COLUMNS
        }
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Clustering failed: {str(e)}")


@app.get("/clusters/visualization")
def get_clusters_visualization(sample: int = 1000, n_clusters: int = 8):
    """Get cluster visualization data with dimensionality reduction for scatter plot"""
    from src.processing.preprocess import load_raw, prepare_for_clustering, CATEGORICAL_COLUMNS
    from src.models.cluster_model import ClusterModel
    from sklearn.decomposition import PCA
    import numpy as np
    
    try:
        # Load and prepare data
        df = load_raw()
        
        # Sample the data (limit for visualization performance)
        sample_size = min(sample, len(df), 2000)  # Max 2000 points for visualization
        df_sample = df.sample(n=sample_size, random_state=42)
        
        # Prepare for clustering
        X_orig, X_cluster = prepare_for_clustering(df_sample)
        
        # Run clustering
        model = ClusterModel(n_clusters=n_clusters)
        metrics = model.fit(X_cluster)
        labels = model.predict(X_cluster)
        
        # Reduce to 2D using PCA for visualization
        pca = PCA(n_components=2, random_state=42)
        X_2d = pca.fit_transform(X_cluster)
        
        # Prepare scatter plot data
        scatter_data = []
        for i in range(len(X_2d)):
            scatter_data.append({
                "x": float(X_2d[i, 0]),
                "y": float(X_2d[i, 1]),
                "cluster": int(labels[i])
            })
        
        # Calculate cluster distribution
        cluster_distribution = []
        cluster_sizes = pd.Series(labels).value_counts().sort_index()
        
        # Define colors for clusters
        colors = [
            "hsl(var(--primary))",
            "hsl(var(--success))", 
            "hsl(var(--warning))",
            "hsl(var(--destructive))",
            "hsl(var(--accent))",
            "#3b82f6",
            "#8b5cf6",
            "#ec4899",
            "#f97316",
            "#14b8a6",
            "#f59e0b",
            "#06b6d4",
            "#84cc16",
            "#a855f7",
            "#ef4444"
        ]
        
        for cluster_id in range(n_clusters):
            size = int(cluster_sizes.get(cluster_id, 0))
            cluster_distribution.append({
                "name": f"Cluster {cluster_id + 1}",
                "value": size,
                "color": colors[cluster_id % len(colors)]
            })
        
        # Calculate cluster characteristics
        cluster_characteristics = []
        for cluster_id in range(n_clusters):
            cluster_mask = labels == cluster_id
            cluster_data = df_sample[cluster_mask]
            
            # Get diverse characteristics from different feature types
            characteristics = []
            
            # 1. Most common crash type
            if 'first_crash_type' in cluster_data.columns:
                top_crash = cluster_data['first_crash_type'].mode()[0] if len(cluster_data['first_crash_type'].mode()) > 0 else "N/A"
                characteristics.append(f"Crash Type: {top_crash}")
            
            # 2. Most common weather condition
            if 'weather_condition' in cluster_data.columns:
                top_weather = cluster_data['weather_condition'].mode()[0] if len(cluster_data['weather_condition'].mode()) > 0 else "N/A"
                characteristics.append(f"Weather: {top_weather}")
            
            # 3. Most common lighting condition
            if 'lighting_condition' in cluster_data.columns:
                top_lighting = cluster_data['lighting_condition'].mode()[0] if len(cluster_data['lighting_condition'].mode()) > 0 else "N/A"
                characteristics.append(f"Lighting: {top_lighting}")
            
            # 4. Most common primary cause
            if 'prim_contributory_cause' in cluster_data.columns:
                top_cause = cluster_data['prim_contributory_cause'].mode()[0] if len(cluster_data['prim_contributory_cause'].mode()) > 0 else "N/A"
                # Truncate long causes
                if len(top_cause) > 25:
                    top_cause = top_cause[:22] + "..."
                characteristics.append(f"Primary Cause: {top_cause}")
            
            # 5. Average number of units
            if 'num_units' in cluster_data.columns:
                avg_units = cluster_data['num_units'].mean()
                characteristics.append(f"Avg Units: {avg_units:.1f}")
            
            # 6. Peak hour range
            if 'crash_hour' in cluster_data.columns:
                peak_hour = int(cluster_data['crash_hour'].mode()[0]) if len(cluster_data['crash_hour'].mode()) > 0 else 0
                characteristics.append(f"Peak Hour: {peak_hour}:00")
            
            cluster_characteristics.append({
                "cluster_id": cluster_id,
                "size": int(cluster_sizes.get(cluster_id, 0)),
                "characteristics": characteristics[:5]  # Top 5 characteristics
            })
        
        return {
            "scatter_data": scatter_data,
            "distribution": cluster_distribution,
            "characteristics": cluster_characteristics,
            "silhouette_score": float(metrics.silhouette),
            "n_clusters": n_clusters,
            "sample_size": sample_size,
            "variance_explained": float(pca.explained_variance_ratio_.sum())
        }
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Visualization failed: {str(e)}")


