"""Test script to verify API endpoints work correctly"""
import requests
import json

BASE_URL = "http://127.0.0.1:8000"

def test_health():
    print("Testing /health endpoint...")
    response = requests.get(f"{BASE_URL}/health")
    print(f"Status: {response.status_code}")
    print(json.dumps(response.json(), indent=2))
    print()

def test_predict():
    print("Testing /predict/severity endpoint...")
    test_data = {
        "traffic_control_device": "TRAFFIC SIGNAL",
        "weather_condition": "RAIN",
        "lighting_condition": "DARKNESS, LIGHTED ROAD",
        "first_crash_type": "REAR END",
        "trafficway_type": "FOUR WAY",
        "alignment": "STRAIGHT AND LEVEL",
        "roadway_surface_cond": "WET",
        "road_defect": "NO DEFECTS",
        "crash_type": "INJURY AND / OR TOW DUE TO CRASH",
        "intersection_related_i": "Y",
        "prim_contributory_cause": "FOLLOWING TOO CLOSELY",
        "num_units": 3,
        "crash_hour": 22,
        "crash_day_of_week": 5,
        "crash_month": 11
    }
    
    response = requests.post(f"{BASE_URL}/predict/severity", json=test_data)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        print(json.dumps(response.json(), indent=2))
    else:
        print(f"Error: {response.text}")
    print()

def test_clustering():
    print("Testing /clusters/summary endpoint...")
    response = requests.get(f"{BASE_URL}/clusters/summary?sample=1000&n_clusters=8")
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        result = response.json()
        print(f"Sample size: {result['sample_size']}")
        print(f"Number of clusters: {result['n_clusters']}")
        print(f"Silhouette score: {result['silhouette_score']:.4f}")
        print(f"Cluster profiles:")
        for profile in result['cluster_profiles']:
            print(f"  Cluster {profile['cluster_id']}: {profile['size']} samples ({profile['percentage']:.1f}%)")
    else:
        print(f"Error: {response.text}")
    print()

def test_samples():
    print("Testing /samples/test endpoint...")
    response = requests.get(f"{BASE_URL}/samples/test")
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        samples = response.json()['samples']
        print(f"Found {len(samples)} sample test cases")
        for sample in samples:
            print(f"  - {sample['name']}")
    print()

if __name__ == "__main__":
    print("="*60)
    print("API ENDPOINT TESTS")
    print("="*60)
    print()
    
    try:
        test_health()
        test_samples()
        test_predict()
        test_clustering()
        
        print("="*60)
        print("ALL TESTS COMPLETED")
        print("="*60)
    except requests.exceptions.ConnectionError:
        print("ERROR: Could not connect to API. Make sure the backend is running on port 8000")
    except Exception as e:
        print(f"ERROR: {e}")
        import traceback
        traceback.print_exc()
