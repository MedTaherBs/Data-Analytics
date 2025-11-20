import axios from 'axios';

// API Base URL - update if your backend is on a different host
const API_BASE_URL = 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface SeverityMetrics {
  train: {
    accuracy: number;
    precision: number;
    recall: number;
    f1_score: number;
    confusion_matrix: number[][];
  };
  test: {
    accuracy: number;
    precision: number;
    recall: number;
    f1_score: number;
    confusion_matrix: number[][];
    true_positives: number;
    true_negatives: number;
    false_positives: number;
    false_negatives: number;
    per_class: {
      precision: number[];
      recall: number[];
      f1_score: number[];
      support: number[];
    };
  };
  roc_curves: {
    [key: string]: {
      fpr: number[];
      tpr: number[];
      auc: number;
    };
  };
  class_labels: string[];
}

export interface ClusterMetrics {
  n_clusters: number;
  silhouette_score: number;
  sample_size: number;
  cluster_sizes: { [key: string]: number };
  cluster_stats: {
    [key: string]: {
      size: number;
      avg_injuries: number;
      top_features: { [key: string]: string };
      severity_distribution: { [key: string]: number };
    };
  };
}

export interface CorrelationMatrix {
  columns: string[];
  matrix: number[][];
}

export interface FeatureImportance {
  features: {
    feature: string;
    importance: number;
  }[];
}

export interface TestSample {
  name: string;
  description: string;
  data: SeverityRequest;
}

export interface SeverityRequest {
  traffic_control_device: string;
  weather_condition: string;
  lighting_condition: string;
  first_crash_type: string;
  trafficway_type: string;
  alignment: string;
  roadway_surface_cond: string;
  road_defect: string;
  crash_type: string;
  intersection_related_i: string;
  prim_contributory_cause: string;
  num_units: number;
  crash_hour: number;
  crash_day_of_week: number;
  crash_month: number;
}

export interface SeverityPrediction {
  severity_label: number;
  severity_name: string;
  confidence: number;
  probabilities: { [key: string]: number };
}

export interface MetricDescriptions {
  [key: string]: string;
}

export interface ClusterVisualization {
  scatter_data: {
    x: number;
    y: number;
    cluster: number;
  }[];
  distribution: {
    name: string;
    value: number;
    color: string;
  }[];
  characteristics: {
    cluster_id: number;
    size: number;
    characteristics: string[];
  }[];
  silhouette_score: number;
  n_clusters: number;
  sample_size: number;
  variance_explained: number;
}

// API Calls
export const apiService = {
  // Health check
  async getHealth() {
    const response = await api.get('/health');
    return response.data;
  },

  // Get metric descriptions for tooltips
  async getMetricDescriptions(): Promise<MetricDescriptions> {
    const response = await api.get('/metrics/descriptions');
    return response.data;
  },

  // Get severity model metrics
  async getSeverityMetrics(): Promise<SeverityMetrics> {
    const response = await api.get('/metrics/severity');
    return response.data;
  },

  // Get clustering metrics
  async getClusterMetrics(): Promise<ClusterMetrics> {
    const response = await api.get('/metrics/clustering');
    return response.data;
  },

  // Get correlation matrix
  async getCorrelationMatrix(): Promise<CorrelationMatrix> {
    const response = await api.get('/data/correlation');
    return response.data;
  },

  // Get feature importance
  async getFeatureImportance(): Promise<FeatureImportance> {
    const response = await api.get('/data/feature-importance');
    return response.data;
  },

  // Get test samples
  async getTestSamples(): Promise<{ samples: TestSample[] }> {
    const response = await api.get('/samples/test');
    return response.data;
  },

  // Predict severity
  async predictSeverity(data: SeverityRequest): Promise<SeverityPrediction> {
    const response = await api.post('/predict/severity', data);
    return response.data;
  },

  // Get cluster visualization data
  async getClusterVisualization(sample: number = 1000, n_clusters: number = 8): Promise<ClusterVisualization> {
    const response = await api.get(`/clusters/visualization?sample=${sample}&n_clusters=${n_clusters}`);
    return response.data;
  },
};

export default apiService;
