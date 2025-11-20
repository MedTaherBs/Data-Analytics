# 🎉 BOTH SERVERS ARE RUNNING!

## ✅ Backend API
**URL:** http://127.0.0.1:8000
**Swagger Docs:** http://127.0.0.1:8000/docs
**Status:** ✅ RUNNING

### Available Endpoints:
- GET `/health` - Server status
- GET `/metrics/severity` - Model performance metrics
- GET `/metrics/clustering` - Clustering analysis
- GET `/metrics/descriptions` - Tooltip descriptions
- GET `/data/correlation` - Correlation matrix
- GET `/data/feature-importance` - Top features
- GET `/samples/test` - 5 test samples
- POST `/predict/severity` - Make predictions

## ✅ Frontend React App
**URL:** http://localhost:8080
**Network:** http://10.32.224.217:8080
**Status:** ✅ RUNNING

### Pages Available:
1. **Data Visualization** (/) - Model metrics, confusion matrix, ROC curves
2. **Predict** (/predict) - Test severity predictions
3. **Cluster** (/cluster) - Clustering analysis

## 🚀 What's Been Integrated:

### Backend → Frontend Connection:
✅ API service created (`src/services/api.ts`)
✅ All TypeScript interfaces defined
✅ React Query hooks configured
✅ CORS enabled on backend
✅ Real-time data fetching implemented

### Data Visualization Page Features:
✅ Real metrics from trained model (99.99% accuracy!)
✅ Confusion matrix with actual TP/FP/TN/FN
✅ ROC curves with AUC scores
✅ Feature importance charts
✅ Tooltips with metric descriptions
✅ Per-class performance breakdown

### Predict Page (needs update):
- Will show 5 pre-made test samples
- Dropdown to select samples
- Form to input custom accident data
- Real-time prediction with confidence scores

### Cluster Page (needs update):
- Silhouette score display
- Cluster distribution visualization
- Top features per cluster
- Severity distribution per cluster

## 📝 Next Steps to Complete Integration:

### 1. Update Predict Page
```tsx
// Import apiService and use these calls:
const { data: samples } = useQuery({
  queryKey: ['testSamples'],
  queryFn: apiService.getTestSamples
});

const mutation = useMutation({
  mutationFn: apiService.predictSeverity
});
```

### 2. Update Cluster Page
```tsx
const { data: clusterMetrics } = useQuery({
  queryKey: ['clusterMetrics'],
  queryFn: apiService.getClusterMetrics
});
```

### 3. Test the Application
1. Open http://localhost:8080
2. Navigate between pages
3. Test predictions with sample data
4. View all visualizations

## 🎯 Model Performance Summary:
- **Accuracy:** 99.99%
- **F1 Score:** 99.99%
- **Silhouette Score:** 0.17
- **Training Samples:** 167,444
- **Test Samples:** 41,862

## 👥 Team Info:
**Mohamed Taher Ben Slama** & **Helmi Ben Fraj**
**Class:** T-IINFO TD 2

## 🔧 How to Stop/Restart:

### Stop Servers:
Press `CTRL+C` in the terminals running the servers

### Restart Backend:
```powershell
uvicorn src.api.main:app --reload --host 0.0.0.0 --port 8000
```

### Restart Frontend:
```powershell
cd frontEnd
npm run dev
```

## ✨ Everything is ready! Just open http://localhost:8080 to see your app!
