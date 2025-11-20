"""
Training script for both clustering and severity prediction models.
Generates all metrics, confusion matrices, and visualizations data.
"""
import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    classification_report, confusion_matrix, roc_curve, auc,
    precision_recall_fscore_support, accuracy_score
)
from sklearn.preprocessing import label_binarize
from src.config import CLUSTER_MODEL_FILE, SEVERITY_MODEL_FILE, MODEL_ARTIFACT_DIR
from src.processing.preprocess import (
    load_raw, basic_clean, prepare_for_clustering, prepare_for_severity,
    CATEGORICAL_COLUMNS, NUMERIC_INJURY_COLS
)
from src.models.cluster_model import ClusterModel
from src.models.severity_model import SeverityModel


def train_severity_model():
    """Train severity model and save metrics"""
    print("Loading and preparing data for severity model...")
    df = basic_clean(load_raw())
    X, y = prepare_for_severity(df)
    
    # Train/test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"Training samples: {len(X_train)}, Test samples: {len(X_test)}")
    
    # Train model
    print("Training severity model...")
    sm = SeverityModel()
    sm.fit(X_train, y_train)
    
    # Predictions
    y_pred_train = sm.predict(X_train)
    y_pred_test = sm.predict(X_test)
    y_proba_test = sm.predict_proba(X_test)
    
    # Calculate metrics
    print("Calculating metrics...")
    metrics = calculate_severity_metrics(y_train, y_pred_train, y_test, y_pred_test, y_proba_test)
    
    # Save model and metrics
    sm.save()
    joblib.dump(metrics, MODEL_ARTIFACT_DIR / "severity_metrics.joblib")
    
    # Save feature importance
    feature_importance = get_feature_importance(sm, X_train.columns.tolist())
    joblib.dump(feature_importance, MODEL_ARTIFACT_DIR / "feature_importance.joblib")
    
    print("Severity model training complete!")
    return metrics


def calculate_severity_metrics(y_train, y_pred_train, y_test, y_pred_test, y_proba_test):
    """Calculate comprehensive metrics for severity model"""
    
    # Confusion matrix
    cm_train = confusion_matrix(y_train, y_pred_train)
    cm_test = confusion_matrix(y_test, y_pred_test)
    
    # Classification metrics
    precision_train, recall_train, f1_train, _ = precision_recall_fscore_support(
        y_train, y_pred_train, average='weighted', zero_division=0
    )
    precision_test, recall_test, f1_test, _ = precision_recall_fscore_support(
        y_test, y_pred_test, average='weighted', zero_division=0
    )
    
    # Per-class metrics
    precision_per_class, recall_per_class, f1_per_class, support = precision_recall_fscore_support(
        y_test, y_pred_test, average=None, zero_division=0
    )
    
    # Accuracy
    acc_train = accuracy_score(y_train, y_pred_train)
    acc_test = accuracy_score(y_test, y_pred_test)
    
    # ROC curves (one-vs-rest for multiclass)
    n_classes = len(np.unique(y_test))
    y_test_bin = label_binarize(y_test, classes=range(n_classes))
    
    roc_data = {}
    for i in range(n_classes):
        if y_test_bin[:, i].sum() > 0:  # Only if class exists
            fpr, tpr, _ = roc_curve(y_test_bin[:, i], y_proba_test[:, i])
            roc_auc = auc(fpr, tpr)
            roc_data[f"class_{i}"] = {
                "fpr": fpr.tolist(),
                "tpr": tpr.tolist(),
                "auc": float(roc_auc)
            }
    
    # Extract TP, TN, FP, FN from confusion matrix
    tp = np.diag(cm_test).sum()
    fn = cm_test.sum(axis=1).sum() - tp
    fp = cm_test.sum(axis=0).sum() - tp
    tn = cm_test.sum() - (tp + fn + fp)
    
    metrics = {
        "train": {
            "accuracy": float(acc_train),
            "precision": float(precision_train),
            "recall": float(recall_train),
            "f1_score": float(f1_train),
            "confusion_matrix": cm_train.tolist()
        },
        "test": {
            "accuracy": float(acc_test),
            "precision": float(precision_test),
            "recall": float(recall_test),
            "f1_score": float(f1_test),
            "confusion_matrix": cm_test.tolist(),
            "true_positives": int(tp),
            "true_negatives": int(tn),
            "false_positives": int(fp),
            "false_negatives": int(fn),
            "per_class": {
                "precision": precision_per_class.tolist(),
                "recall": recall_per_class.tolist(),
                "f1_score": f1_per_class.tolist(),
                "support": support.tolist()
            }
        },
        "roc_curves": roc_data,
        "class_labels": ["No Injury", "Reported Not Evident", "Non-incapacitating", "Incapacitating"]
    }
    
    return metrics


def get_feature_importance(model, feature_names):
    """Extract feature importance from trained model"""
    try:
        # Get feature importance from RandomForest
        importances = model.pipeline.named_steps['clf'].feature_importances_
        
        # Get feature names after one-hot encoding
        encoded_feature_names = model.pipeline.named_steps['pre'].get_feature_names_out()
        
        # Create importance dictionary
        feature_importance = [
            {"feature": name, "importance": float(imp)}
            for name, imp in zip(encoded_feature_names, importances)
        ]
        
        # Sort by importance
        feature_importance.sort(key=lambda x: x['importance'], reverse=True)
        
        # Return top 30 features
        return feature_importance[:30]
    except Exception as e:
        print(f"Could not extract feature importance: {e}")
        return []


def train_clustering_model(n_clusters=8, sample_size=None):
    """Train clustering model and calculate metrics"""
    print("Loading data for clustering...")
    df = basic_clean(load_raw(limit=sample_size))
    X, X_transformed = prepare_for_clustering(df)
    
    print(f"Clustering {len(df)} samples into {n_clusters} clusters...")
    cm = ClusterModel(n_clusters=n_clusters)
    result = cm.fit(X_transformed)
    
    # Save model
    cm.save()
    
    # Calculate cluster statistics
    df['cluster'] = result.labels
    cluster_stats = calculate_cluster_stats(df, X)
    
    metrics = {
        "n_clusters": result.n_clusters,
        "silhouette_score": float(result.silhouette),
        "sample_size": len(df),
        "cluster_sizes": df['cluster'].value_counts().to_dict(),
        "cluster_stats": cluster_stats
    }
    
    joblib.dump(metrics, MODEL_ARTIFACT_DIR / "cluster_metrics.joblib")
    
    print("Clustering complete!")
    return metrics


def calculate_cluster_stats(df, X):
    """Calculate statistics for each cluster"""
    stats = {}
    
    for cluster_id in df['cluster'].unique():
        cluster_data = df[df['cluster'] == cluster_id]
        
        # Most common categorical values
        top_features = {}
        for col in CATEGORICAL_COLUMNS[:5]:  # Top 5 categorical features
            if col in cluster_data.columns:
                top_value = cluster_data[col].mode()[0] if len(cluster_data[col].mode()) > 0 else "UNKNOWN"
                top_features[col] = top_value
        
        # Average injury metrics
        avg_injuries = cluster_data['injuries_total'].mean() if 'injuries_total' in cluster_data.columns else 0
        
        stats[int(cluster_id)] = {
            "size": int(len(cluster_data)),
            "avg_injuries": float(avg_injuries),
            "top_features": top_features,
            "severity_distribution": cluster_data['severity_label'].value_counts().to_dict() if 'severity_label' in cluster_data.columns else {}
        }
    
    return stats


def calculate_correlation_matrix():
    """Calculate correlation matrix for numeric features"""
    print("Calculating correlation matrix...")
    df = basic_clean(load_raw())
    
    numeric_cols = NUMERIC_INJURY_COLS + ['severity_label']
    corr_df = df[numeric_cols].corr()
    
    correlation_data = {
        "columns": corr_df.columns.tolist(),
        "matrix": corr_df.values.tolist()
    }
    
    joblib.dump(correlation_data, MODEL_ARTIFACT_DIR / "correlation_matrix.joblib")
    print("Correlation matrix saved!")
    return correlation_data


if __name__ == "__main__":
    print("Starting model training pipeline...")
    print("=" * 50)
    
    # Train severity model
    severity_metrics = train_severity_model()
    print(f"\nSeverity Model Test Accuracy: {severity_metrics['test']['accuracy']:.4f}")
    print(f"F1 Score: {severity_metrics['test']['f1_score']:.4f}")
    
    # Train clustering model
    cluster_metrics = train_clustering_model(n_clusters=8, sample_size=10000)
    print(f"\nClustering Silhouette Score: {cluster_metrics['silhouette_score']:.4f}")
    
    # Calculate correlation matrix
    correlation_data = calculate_correlation_matrix()
    
    print("\n" + "=" * 50)
    print("Training complete! All artifacts saved.")
