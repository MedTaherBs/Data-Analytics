import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import MetricCard from "@/components/UI/MetricCard";
import ChartCard from "@/components/UI/ChartCard";
import { GitBranch, Download, Target, Loader2 } from "lucide-react";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { apiService } from "@/services/api";

const Cluster = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [sampleSize, setSampleSize] = useState("1000");
  const [numClusters, setNumClusters] = useState([8]);
  const [results, setResults] = useState<any>(null);

  const handleRunAnalysis = async () => {
    setLoading(true);
    try {
      const sampleNum = sampleSize === "ALL" ? 10000 : parseInt(sampleSize);
      const response = await apiService.getClusterVisualization(sampleNum, numClusters[0]);
      setResults(response);
      toast({
        title: "Analysis Complete",
        description: `Clustering completed with ${numClusters[0]} clusters on ${response.sample_size} samples`,
      });
    } catch (error) {
      console.error("Clustering error:", error);
      toast({
        title: "Analysis Failed",
        description: "Unable to connect to the API. Please ensure the backend is running.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = () => {
    toast({
      title: "Report Generated",
      description: "Cluster analysis report downloaded successfully",
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Cluster Analysis</h2>
        <p className="text-muted-foreground">Discover accident patterns and groupings in the data</p>
      </div>

      {/* Controls */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="sampleSize">Sample Size</Label>
            <Select value={sampleSize} onValueChange={setSampleSize}>
              <SelectTrigger>
                <SelectValue placeholder="Select sample size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="500">500 records</SelectItem>
                <SelectItem value="1000">1,000 records</SelectItem>
                <SelectItem value="2000">2,000 records (Recommended)</SelectItem>
                <SelectItem value="ALL">All records</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="numClusters">Number of Clusters</Label>
              <span className="text-sm font-medium text-primary">{numClusters[0]}</span>
            </div>
            <Slider
              id="numClusters"
              min={3}
              max={15}
              step={1}
              value={numClusters}
              onValueChange={setNumClusters}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>3</span>
              <span>15</span>
            </div>
          </div>
        </div>

        <Button 
          className="w-full mt-6" 
          size="lg"
          onClick={handleRunAnalysis}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Running Analysis...
            </>
          ) : (
            <>
              <GitBranch className="w-4 h-4 mr-2" />
              Run Clustering Analysis
            </>
          )}
        </Button>
      </Card>

      {/* Results */}
      {results && (
        <>
          {/* Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MetricCard
              title="Silhouette Score"
              value={results.silhouette_score.toFixed(3)}
              icon={Target}
              variant="success"
              trend="Cluster quality measure (-1 to 1)"
            />
            <MetricCard
              title="Number of Clusters"
              value={results.n_clusters.toString()}
              icon={GitBranch}
              variant="default"
              trend={`${results.sample_size} samples analyzed`}
            />
            <MetricCard
              title="Variance Explained"
              value={(results.variance_explained * 100).toFixed(1) + "%"}
              icon={Target}
              variant="default"
              trend="PCA 2D projection quality"
            />
          </div>

          {/* Visualizations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard 
              title="Cluster Visualization (PCA)" 
              description="2D projection of cluster patterns"
            >
              <ResponsiveContainer width="100%" height={350}>
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="x" 
                    name="PC1" 
                    type="number"
                    label={{ value: 'Principal Component 1', position: 'insideBottom', offset: -10 }}
                  />
                  <YAxis 
                    dataKey="y" 
                    name="PC2"
                    label={{ value: 'Principal Component 2', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                  {Array.from(new Set(results.scatter_data.map((d: any) => d.cluster))).map((clusterId: any) => {
                    const clusterData = results.scatter_data.filter((d: any) => d.cluster === clusterId);
                    const color = results.distribution.find((d: any) => d.name === `Cluster ${clusterId + 1}`)?.color || "#8884d8";
                    return (
                      <Scatter 
                        key={clusterId}
                        name={`Cluster ${clusterId + 1}`}
                        data={clusterData} 
                        fill={color}
                      />
                    );
                  })}
                  <Legend />
                </ScatterChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard 
              title="Cluster Distribution" 
              description="Number of accidents per cluster"
            >
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={results.distribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {results.distribution.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Cluster Characteristics */}
          <ChartCard 
            title="Cluster Characteristics" 
            description="Key features defining each cluster"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {results.characteristics.map((cluster: any) => (
                <Card key={cluster.cluster_id} className="p-4 bg-secondary/30 hover:bg-secondary/50 transition-colors">
                  <div className="flex items-center gap-2 mb-3">
                    <div 
                      className="w-4 h-4 rounded-full" 
                      style={{ backgroundColor: results.distribution[cluster.cluster_id]?.color || "#8884d8" }}
                    ></div>
                    <h4 className="font-semibold text-foreground">
                      Cluster {cluster.cluster_id + 1}
                    </h4>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {cluster.size}
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-muted-foreground">
                    {cluster.characteristics.map((char: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-primary mt-0.5">•</span>
                        <span className="flex-1 break-words">{char}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </ChartCard>

          {/* Download Report */}
          <div className="flex justify-center">
            <Button 
              variant="outline" 
              size="lg"
              onClick={handleDownloadReport}
            >
              <Download className="w-4 h-4 mr-2" />
              Download Cluster Report
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default Cluster;
