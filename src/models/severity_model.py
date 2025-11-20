from dataclasses import dataclass
from typing import Any
import joblib
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report
from src.processing.preprocess import CATEGORICAL_COLUMNS, NUMERIC_CONTEXTUAL_COLS
from src.config import SEVERITY_MODEL_FILE

@dataclass
class SeverityMetrics:
    report: str

class SeverityModel:
    def __init__(self, random_state: int = 42):
        self.random_state = random_state
        self.pipeline: Pipeline | None = None

    def build_pipeline(self):
        pre = ColumnTransformer([
            ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_COLUMNS),
            ("num", "passthrough", NUMERIC_CONTEXTUAL_COLS)
        ])
        clf = RandomForestClassifier(n_estimators=150, random_state=self.random_state, n_jobs=-1)
        self.pipeline = Pipeline([
            ("pre", pre),
            ("clf", clf)
        ])
        return self.pipeline

    def fit(self, X, y):
        if self.pipeline is None:
            self.build_pipeline()
        self.pipeline.fit(X, y)
        y_pred = self.pipeline.predict(X)
        rep = classification_report(y, y_pred)
        return SeverityMetrics(report=rep)

    def predict(self, X):
        if self.pipeline is None:
            raise ValueError("Pipeline not fitted")
        return self.pipeline.predict(X)
    
    def predict_proba(self, X):
        if self.pipeline is None:
            raise ValueError("Pipeline not fitted")
        return self.pipeline.predict_proba(X)

    def save(self):
        if self.pipeline is None:
            raise ValueError("Pipeline not fitted")
        joblib.dump(self.pipeline, SEVERITY_MODEL_FILE)

    def load(self):
        self.pipeline = joblib.load(SEVERITY_MODEL_FILE)
        return self.pipeline
