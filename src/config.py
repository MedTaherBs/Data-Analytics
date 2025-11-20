from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "traffic_accidents.csv"
MODEL_ARTIFACT_DIR = BASE_DIR / "src" / "models" / "artifacts"
MODEL_ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)

CLUSTER_MODEL_FILE = MODEL_ARTIFACT_DIR / "cluster_model.joblib"
SEVERITY_MODEL_FILE = MODEL_ARTIFACT_DIR / "severity_model.joblib"
COUNT_FORECAST_MODEL_FILE = MODEL_ARTIFACT_DIR / "count_forecast_model.joblib"

TIME_FORMAT = "%m/%d/%Y %I:%M:%S %p"
