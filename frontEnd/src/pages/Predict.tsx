import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Brain, AlertCircle } from "lucide-react";
import axios from "axios";

const Predict = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    traffic_control_device: "",
    weather_condition: "",
    lighting_condition: "",
    first_crash_type: "",
    trafficway_type: "",
    alignment: "",
    roadway_surface_cond: "",
    road_defect: "",
    crash_type: "",
    intersection_related_i: "",
    prim_contributory_cause: "",
    num_units: 1,
    crash_hour: 12,
    crash_day_of_week: 0,
    crash_month: 1,
  });

  const sampleCases = {
    "minor-no-injury": {
      traffic_control_device: "TRAFFIC SIGNAL",
      weather_condition: "CLEAR",
      lighting_condition: "DAYLIGHT",
      first_crash_type: "TURNING",
      trafficway_type: "NOT DIVIDED",
      alignment: "STRAIGHT AND LEVEL",
      roadway_surface_cond: "DRY",
      road_defect: "NO DEFECTS",
      crash_type: "NO INJURY / DRIVE AWAY",
      intersection_related_i: "Y",
      prim_contributory_cause: "IMPROPER TURNING/NO SIGNAL",
      num_units: 2,
      crash_hour: 13,
      crash_day_of_week: 3,
      crash_month: 6,
    },
    "moderate-reported": {
      traffic_control_device: "TRAFFIC SIGNAL",
      weather_condition: "CLEAR",
      lighting_condition: "DAYLIGHT",
      first_crash_type: "ANGLE",
      trafficway_type: "FOUR WAY",
      alignment: "STRAIGHT AND LEVEL",
      roadway_surface_cond: "DRY",
      road_defect: "NO DEFECTS",
      crash_type: "INJURY AND / OR TOW DUE TO CRASH",
      intersection_related_i: "Y",
      prim_contributory_cause: "FAILING TO YIELD RIGHT-OF-WAY",
      num_units: 2,
      crash_hour: 15,
      crash_day_of_week: 3,
      crash_month: 8,
    },
    "serious-injury": {
      traffic_control_device: "TRAFFIC SIGNAL",
      weather_condition: "CLEAR",
      lighting_condition: "DAYLIGHT",
      first_crash_type: "ANGLE",
      trafficway_type: "FOUR WAY",
      alignment: "STRAIGHT AND LEVEL",
      roadway_surface_cond: "DRY",
      road_defect: "NO DEFECTS",
      crash_type: "INJURY AND / OR TOW DUE TO CRASH",
      intersection_related_i: "Y",
      prim_contributory_cause: "FAILING TO YIELD RIGHT-OF-WAY",
      num_units: 3,
      crash_hour: 19,
      crash_day_of_week: 5,
      crash_month: 8,
    },
    "severe-incapacitating": {
      traffic_control_device: "NO CONTROLS",
      weather_condition: "CLEAR",
      lighting_condition: "DARKNESS, LIGHTED ROAD",
      first_crash_type: "ANGLE",
      trafficway_type: "NOT DIVIDED",
      alignment: "STRAIGHT AND LEVEL",
      roadway_surface_cond: "DRY",
      road_defect: "NO DEFECTS",
      crash_type: "INJURY AND / OR TOW DUE TO CRASH",
      intersection_related_i: "N",
      prim_contributory_cause: "FAILING TO YIELD RIGHT-OF-WAY",
      num_units: 4,
      crash_hour: 23,
      crash_day_of_week: 6,
      crash_month: 12,
    },
  };

  const handlePredict = async () => {
    setLoading(true);
    try {
      const response = await axios.post("http://127.0.0.1:8000/predict/severity", formData);
      setPrediction(response.data.severity_label);
      toast({
        title: "Prediction Complete",
        description: `Predicted severity: ${response.data.severity_name} (Level ${response.data.severity_label})`,
      });
    } catch (error) {
      console.error("Prediction error:", error);
      toast({
        title: "Prediction Failed",
        description: error.response?.data?.detail || "Unable to connect to the API. Please ensure the backend is running.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadSample = (sampleKey: string) => {
    setFormData(sampleCases[sampleKey as keyof typeof sampleCases]);
    setPrediction(null);
  };

  const getSeverityColor = (severity: number) => {
    if (severity === 0) return "text-success";
    if (severity === 1) return "text-warning";
    if (severity === 2) return "text-destructive";
    return "text-destructive";
  };

  const getSeverityLabel = (severity: number) => {
    const labels = ["Minor", "Moderate", "Serious", "Fatal"];
    return labels[severity] || "Unknown";
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Accident Severity Prediction</h2>
          <p className="text-muted-foreground">Enter accident details to predict severity level (0-3)</p>
        </div>

        {/* Sample Cases */}
        <Card className="p-4 bg-secondary/50">
          <p className="text-sm font-medium mb-3">Quick Start with Sample Scenarios:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => loadSample("minor-no-injury")}
              className="justify-start"
            >
              <span>Daytime Turning Collision</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => loadSample("moderate-reported")}
              className="justify-start"
            >
              <span>Intersection Angle Crash</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => loadSample("serious-injury")}
              className="justify-start"
            >
              <span>Multi-Vehicle Intersection</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => loadSample("severe-incapacitating")}
              className="justify-start"
            >
              <span>Late Night 4-Vehicle Crash</span>
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            💡 Tip: Try different scenarios to see how various factors affect predicted severity.
          </p>
        </Card>

        {/* Form */}
        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="trafficControl">Traffic Control Device</Label>
              <Select value={formData.traffic_control_device} onValueChange={(value) => setFormData({...formData, traffic_control_device: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select device" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TRAFFIC SIGNAL">Traffic Signal</SelectItem>
                  <SelectItem value="STOP SIGN/FLASHER">Stop Sign</SelectItem>
                  <SelectItem value="NO CONTROLS">No Controls</SelectItem>
                  <SelectItem value="YIELD SIGN">Yield Sign</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="weather">Weather Condition</Label>
              <Select value={formData.weather_condition} onValueChange={(value) => setFormData({...formData, weather_condition: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select weather" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CLEAR">Clear</SelectItem>
                  <SelectItem value="RAIN">Rain</SelectItem>
                  <SelectItem value="SNOW">Snow</SelectItem>
                  <SelectItem value="CLOUDY/OVERCAST">Cloudy</SelectItem>
                  <SelectItem value="FOG/SMOKE/HAZE">Fog</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="lighting">Lighting Condition</Label>
              <Select value={formData.lighting_condition} onValueChange={(value) => setFormData({...formData, lighting_condition: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select lighting" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DAYLIGHT">Daylight</SelectItem>
                  <SelectItem value="DARKNESS, LIGHTED ROAD">Darkness (Lighted)</SelectItem>
                  <SelectItem value="DARKNESS">Darkness (Unlighted)</SelectItem>
                  <SelectItem value="DUSK">Dusk</SelectItem>
                  <SelectItem value="DAWN">Dawn</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="crashType">First Crash Type</Label>
              <Select value={formData.first_crash_type} onValueChange={(value) => setFormData({...formData, first_crash_type: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select crash type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="REAR END">Rear End</SelectItem>
                  <SelectItem value="ANGLE">Angle</SelectItem>
                  <SelectItem value="TURNING">Turning</SelectItem>
                  <SelectItem value="SIDESWIPE SAME DIRECTION">Sideswipe</SelectItem>
                  <SelectItem value="HEAD ON">Head On</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="roadSurface">Road Surface Condition</Label>
              <Select value={formData.roadway_surface_cond} onValueChange={(value) => setFormData({...formData, roadway_surface_cond: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select surface" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DRY">Dry</SelectItem>
                  <SelectItem value="WET">Wet</SelectItem>
                  <SelectItem value="SNOW OR SLUSH">Snow or Slush</SelectItem>
                  <SelectItem value="ICE">Ice</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="trafficwayType">Trafficway Type</Label>
              <Select value={formData.trafficway_type} onValueChange={(value) => setFormData({...formData, trafficway_type: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FOUR WAY">Four Way</SelectItem>
                  <SelectItem value="T-INTERSECTION">T-Intersection</SelectItem>
                  <SelectItem value="NOT DIVIDED">Not Divided</SelectItem>
                  <SelectItem value="DIVIDED - W/MEDIAN (NOT RAISED)">Divided w/Median</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="alignment">Road Alignment</Label>
              <Select value={formData.alignment} onValueChange={(value) => setFormData({...formData, alignment: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select alignment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="STRAIGHT AND LEVEL">Straight and Level</SelectItem>
                  <SelectItem value="CURVE, LEVEL">Curve, Level</SelectItem>
                  <SelectItem value="STRAIGHT, ON GRADE">Straight, On Grade</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="roadDefect">Road Defect</Label>
              <Select value={formData.road_defect} onValueChange={(value) => setFormData({...formData, road_defect: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select defect" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NO DEFECTS">No Defects</SelectItem>
                  <SelectItem value="WORN SURFACE">Worn Surface</SelectItem>
                  <SelectItem value="RUTS, HOLES">Ruts, Holes</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="crashType2">Crash Type</Label>
              <Select value={formData.crash_type} onValueChange={(value) => setFormData({...formData, crash_type: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select crash type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NO INJURY / DRIVE AWAY">No Injury / Drive Away</SelectItem>
                  <SelectItem value="INJURY AND / OR TOW DUE TO CRASH">Injury and/or Tow</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="intersection">Intersection Related?</Label>
              <Select value={formData.intersection_related_i} onValueChange={(value) => setFormData({...formData, intersection_related_i: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Y">Yes</SelectItem>
                  <SelectItem value="N">No</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cause">Primary Contributory Cause</Label>
              <Select value={formData.prim_contributory_cause} onValueChange={(value) => setFormData({...formData, prim_contributory_cause: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select cause" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FOLLOWING TOO CLOSELY">Following Too Closely</SelectItem>
                  <SelectItem value="FAILING TO YIELD RIGHT-OF-WAY">Failing to Yield</SelectItem>
                  <SelectItem value="IMPROPER TURNING/NO SIGNAL">Improper Turning/No Signal</SelectItem>
                  <SelectItem value="UNABLE TO DETERMINE">Unable to Determine</SelectItem>
                  <SelectItem value="EXCEEDING SAFE SPEED FOR CONDITIONS">Exceeding Safe Speed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="numUnits">Number of Units</Label>
              <Input
                id="numUnits"
                type="number"
                value={formData.num_units}
                onChange={(e) => setFormData({...formData, num_units: parseInt(e.target.value) || 1})}
                placeholder="e.g., 2"
                min="1"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="crashHour">Crash Hour (0-23)</Label>
              <Input
                id="crashHour"
                type="number"
                min="0"
                max="23"
                value={formData.crash_hour}
                onChange={(e) => setFormData({...formData, crash_hour: parseInt(e.target.value) || 0})}
                placeholder="e.g., 14"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dayOfWeek">Day of Week (0-6)</Label>
              <Input
                id="dayOfWeek"
                type="number"
                min="0"
                max="6"
                value={formData.crash_day_of_week}
                onChange={(e) => setFormData({...formData, crash_day_of_week: parseInt(e.target.value) || 0})}
                placeholder="e.g., 2 (Tuesday)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="month">Month (1-12)</Label>
              <Input
                id="month"
                type="number"
                min="1"
                max="12"
                value={formData.crash_month}
                onChange={(e) => setFormData({...formData, crash_month: parseInt(e.target.value) || 1})}
                placeholder="e.g., 6"
              />
            </div>
          </div>

          <Button 
            className="w-full mt-6" 
            size="lg"
            onClick={handlePredict}
            disabled={loading}
          >
            <Brain className="w-4 h-4 mr-2" />
            {loading ? "Predicting..." : "Predict Severity"}
          </Button>
        </Card>

        {/* Prediction Result */}
        {prediction !== null && (
          <Card className="p-6 border-primary/20 bg-primary/5">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
                <AlertCircle className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Predicted Severity</p>
                <p className={`text-3xl font-bold ${getSeverityColor(prediction)}`}>
                  Level {prediction} - {getSeverityLabel(prediction)}
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Predict;
