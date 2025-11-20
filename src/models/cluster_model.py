from dataclasses import dataclass
from typing import Any
import joblib
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from src.config import CLUSTER_MODEL_FILE

@dataclass
class ClusterResult:
    n_clusters: int
    silhouette: float
    labels: list[int]

class ClusterModel:
    def __init__(self, n_clusters: int = 8, random_state: int = 42):
        self.n_clusters = n_clusters
        self.random_state = random_state
        self.model: KMeans | None = None

    def fit(self, X):
        self.model = KMeans(n_clusters=self.n_clusters, random_state=self.random_state)
        self.model.fit(X)
        sil = silhouette_score(X, self.model.labels_) if self.n_clusters > 1 else -1
        return ClusterResult(n_clusters=self.n_clusters, silhouette=sil, labels=self.model.labels_.tolist())

    def predict(self, X):
        if not self.model:
            raise ValueError("Model not fitted")
        return self.model.predict(X)

    def save(self):
        if not self.model:
            raise ValueError("Model not fitted")
        joblib.dump(self.model, CLUSTER_MODEL_FILE)

    def load(self):
        self.model = joblib.load(CLUSTER_MODEL_FILE)
        return self.model
