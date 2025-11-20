import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MetricCard from "@/components/UI/MetricCard";
import ChartCard from "@/components/UI/ChartCard";
import { Target, TrendingUp, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell,
  ScatterChart, Scatter, ZAxis
} from "recharts";
import { apiService } from "@/services/api";
import {
  Tooltip as UITooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";

const DataVisualization = () => {
  // Fetch real data from API
  const { data: severityMetrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['severityMetrics'],
    queryFn: apiService.getSeverityMetrics,
  });

  const { data: clusterMetrics, isLoading: clusterLoading } = useQuery({
    queryKey: ['clusterMetrics'],
    queryFn: apiService.getClusterMetrics,
  });

  const { data: featureImportanceData, isLoading: featuresLoading } = useQuery({
    queryKey: ['featureImportance'],
    queryFn: apiService.getFeatureImportance,
  });

  const { data: correlationData, isLoading: correlationLoading } = useQuery({
    queryKey: ['correlation'],
    queryFn: apiService.getCorrelationMatrix,
  });

  const { data: metricDescriptions } = useQuery({
    queryKey: ['metricDescriptions'],
    queryFn: apiService.getMetricDescriptions,
  });

  if (metricsLoading || clusterLoading || featuresLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!severityMetrics) {
    return <div className="container mx-auto px-4 py-8">No data available</div>;
  }

  const { test } = severityMetrics;

  // Prepare confusion matrix data for visualization - Create a proper grid
  const confusionMatrix = [
    [
      { label: 'TN', value: test.true_negatives, color: '#10b981', desc: 'True Negatives' },
      { label: 'FP', value: test.false_positives, color: '#ef4444', desc: 'False Positives' }
    ],
    [
      { label: 'FN', value: test.false_negatives, color: '#f59e0b', desc: 'False Negatives' },
      { label: 'TP', value: test.true_positives, color: '#10b981', desc: 'True Positives' }
    ]
  ];

  // Prepare feature importance data
  const featureImportance = featureImportanceData?.features.slice(0, 10).map(f => ({
    feature: f.feature.length > 20 ? f.feature.substring(0, 20) + '...' : f.feature,
    importance: f.importance,
  })) || [];

  // Prepare ROC curve data
  const rocData = severityMetrics.roc_curves.class_0 ? 
    severityMetrics.roc_curves.class_0.fpr.map((fpr, idx) => ({
      fpr,
      tpr: severityMetrics.roc_curves.class_0.tpr[idx],
    })) : [];

  // Per-class metrics
  const perClassData = severityMetrics.class_labels.map((label, idx) => ({
    class: label,
    precision: (test.per_class.precision[idx] * 100).toFixed(1),
    recall: (test.per_class.recall[idx] * 100).toFixed(1),
    f1: (test.per_class.f1_score[idx] * 100).toFixed(1),
  }));

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Data Visualization</h1>
        <p className="text-muted-foreground mt-2">Traffic Accident Severity Model Performance</p>
      </div>

      {/* Performance Metrics */}
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-6">Model Performance Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <TooltipProvider>
            <UITooltip>
              <TooltipTrigger asChild>
                <div>
                  <MetricCard
                    title="F1 Score"
                    value={(test.f1_score * 100).toFixed(2) + "%"}
                    icon={Target}
                    variant="success"
                    trend={metricDescriptions?.f1_score || "Harmonic mean of precision and recall"}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{metricDescriptions?.f1_score}</p>
              </TooltipContent>
            </UITooltip>
          </TooltipProvider>

          <TooltipProvider>
            <UITooltip>
              <TooltipTrigger asChild>
                <div>
                  <MetricCard
                    title="Precision"
                    value={(test.precision * 100).toFixed(2) + "%"}
                    icon={CheckCircle}
                    variant="default"
                    trend={metricDescriptions?.precision || "Ratio of true positives"}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{metricDescriptions?.precision}</p>
              </TooltipContent>
            </UITooltip>
          </TooltipProvider>

          <TooltipProvider>
            <UITooltip>
              <TooltipTrigger asChild>
                <div>
                  <MetricCard
                    title="Recall"
                    value={(test.recall * 100).toFixed(2) + "%"}
                    icon={TrendingUp}
                    variant="default"
                    trend={metricDescriptions?.recall || "Ratio of correctly identified cases"}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{metricDescriptions?.recall}</p>
              </TooltipContent>
            </UITooltip>
          </TooltipProvider>

          <TooltipProvider>
            <UITooltip>
              <TooltipTrigger asChild>
                <div>
                  <MetricCard
                    title="Accuracy"
                    value={(test.accuracy * 100).toFixed(2) + "%"}
                    icon={AlertCircle}
                    variant="success"
                    trend={metricDescriptions?.accuracy || "Overall classification accuracy"}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{metricDescriptions?.accuracy}</p>
              </TooltipContent>
            </UITooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Confusion Matrix & ROC Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard 
          title="Confusion Matrix" 
          description="Predicted vs Actual classifications"
        >
          <div className="flex flex-col items-center justify-center h-[300px]">
            <div className="mb-4 text-sm text-muted-foreground">
              <div className="flex gap-8 mb-2">
                <span className="font-semibold">Predicted →</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold rotate-[-90deg] origin-center absolute left-8">Actual</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full max-w-md">
              {confusionMatrix.map((row, rowIdx) => (
                row.map((cell, colIdx) => {
                  const total = test.true_positives + test.true_negatives + test.false_positives + test.false_negatives;
                  const percentage = ((cell.value / total) * 100).toFixed(1);
                  const isCorrect = (rowIdx === 0 && colIdx === 0) || (rowIdx === 1 && colIdx === 1);
                  
                  return (
                    <TooltipProvider key={`${rowIdx}-${colIdx}`}>
                      <UITooltip>
                        <TooltipTrigger asChild>
                          <div 
                            className={`relative p-6 rounded-lg border-2 transition-all hover:scale-105 cursor-pointer ${
                              isCorrect ? 'border-green-500 bg-green-500/10' : 'border-red-500/50 bg-red-500/5'
                            }`}
                            style={{ backgroundColor: `${cell.color}20` }}
                          >
                            <div className="text-center">
                              <div className="text-xs font-semibold text-muted-foreground mb-1">{cell.label}</div>
                              <div className="text-2xl font-bold" style={{ color: cell.color }}>
                                {cell.value}
                              </div>
                              <div className="text-xs text-muted-foreground mt-1">{percentage}%</div>
                            </div>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="font-semibold">{cell.desc}</p>
                          <p>{cell.value} instances ({percentage}%)</p>
                        </TooltipContent>
                      </UITooltip>
                    </TooltipProvider>
                  );
                })
              ))}
            </div>
            <div className="mt-4 flex gap-6 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-green-500"></div>
                <span>Correct</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-red-500"></div>
                <span>Incorrect</span>
              </div>
            </div>
          </div>
        </ChartCard>

        <ChartCard 
          title="ROC Curve - Class 0" 
          description={`AUC Score: ${severityMetrics.roc_curves.class_0?.auc.toFixed(3) || 'N/A'} (Area Under Curve)`}
        >
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={rocData} margin={{ top: 5, right: 30, left: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="fpr" 
                label={{ value: "False Positive Rate", position: "insideBottom", offset: -10 }}
                domain={[0, 1]}
                type="number"
              />
              <YAxis 
                label={{ value: "True Positive Rate", angle: -90, position: "insideLeft" }}
                domain={[0, 1]}
              />
              <Tooltip 
                formatter={(value: number) => value.toFixed(3)}
                labelFormatter={(label) => `FPR: ${Number(label).toFixed(3)}`}
              />
              <Line 
                type="monotone" 
                dataKey="tpr" 
                stroke="hsl(var(--primary))" 
                strokeWidth={3}
                dot={false}
                name="ROC Curve"
              />
              {/* Diagonal reference line for random classifier */}
              <Line 
                type="monotone" 
                data={[{fpr: 0, tpr: 0}, {fpr: 1, tpr: 1}]}
                dataKey="tpr"
                stroke="hsl(var(--muted-foreground))" 
                strokeDasharray="5 5"
                strokeWidth={1}
                dot={false}
                name="Random Classifier"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Feature Importance */}
      <ChartCard 
        title="Feature Importance" 
        description="Top factors affecting accident severity"
      >
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={featureImportance} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="feature" type="category" width={120} />
            <Tooltip />
            <Bar dataKey="importance" fill="hsl(var(--primary))" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
};

export default DataVisualization;
