import pandas as pd
import numpy as np
from typing import Tuple
from src.config import DATA_PATH, TIME_FORMAT

CATEGORICAL_COLUMNS = [
    "traffic_control_device","weather_condition","lighting_condition","first_crash_type",
    "trafficway_type","alignment","roadway_surface_cond","road_defect","crash_type",
    "intersection_related_i","prim_contributory_cause"
]

# Features for CLUSTERING (includes injury data)
NUMERIC_INJURY_COLS = [
    "injuries_total","injuries_fatal","injuries_incapacitating","injuries_non_incapacitating",
    "injuries_reported_not_evident","injuries_no_indication","num_units","crash_hour","crash_day_of_week","crash_month"
]

# Features for SEVERITY PREDICTION (NO injury data - that's what we're predicting!)
NUMERIC_CONTEXTUAL_COLS = [
    "num_units","crash_hour","crash_day_of_week","crash_month"
]

SEVERITY_TARGET = "most_severe_injury"

SEVERITY_MAPPING = {
    "NO INDICATION OF INJURY":0,
    "REPORTED, NOT EVIDENT":1,
    "NONINCAPACITATING INJURY":2,
    "INCAPACITATING INJURY":3,
    # Fatal would be higher if exists in dataset variations
}

def load_raw(limit: int | None = None) -> pd.DataFrame:
    df = pd.read_csv(DATA_PATH, parse_dates=["crash_date"], date_parser=lambda x: pd.to_datetime(x, format=TIME_FORMAT, errors='coerce'))
    if limit:
        df = df.head(limit)
    return df


def basic_clean(df: pd.DataFrame) -> pd.DataFrame:
    # Drop rows without crash_date
    df = df[df["crash_date"].notna()].copy()
    # Standardize severity target
    df[SEVERITY_TARGET] = df[SEVERITY_TARGET].str.strip()
    df["severity_label"] = df[SEVERITY_TARGET].map(SEVERITY_MAPPING).fillna(0)
    # Handle unknown strings unify
    for col in CATEGORICAL_COLUMNS:
        df[col] = df[col].fillna("UNKNOWN").str.upper()
    return df


def prepare_for_clustering(df: pd.DataFrame) -> Tuple[pd.DataFrame, np.ndarray]:
    from sklearn.preprocessing import OneHotEncoder
    from sklearn.compose import ColumnTransformer

    # Use contextual features for clustering (no injury data)
    feature_cols = CATEGORICAL_COLUMNS + NUMERIC_CONTEXTUAL_COLS
    X = df[feature_cols].copy()
    ct = ColumnTransformer([
        ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), CATEGORICAL_COLUMNS),
        ("num", "passthrough", NUMERIC_CONTEXTUAL_COLS)
    ])
    X_t = ct.fit_transform(X)
    # Convert to dense array if sparse
    if hasattr(X_t, 'toarray'):
        X_t = X_t.toarray()
    return X, X_t


def prepare_for_severity(df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.Series]:
    # Use ONLY contextual features - NO injury data (that's what we're predicting!)
    feature_cols = CATEGORICAL_COLUMNS + NUMERIC_CONTEXTUAL_COLS
    X = df[feature_cols].copy()
    y = df["severity_label"].astype(int)
    return X, y
