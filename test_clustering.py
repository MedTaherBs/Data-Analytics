"""Quick test for clustering endpoint"""
import requests
import json

url = "http://127.0.0.1:8000/clusters/summary?sample=1000&n_clusters=8"

print(f"Testing: {url}")
try:
    response = requests.get(url, timeout=30)
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        print(json.dumps(data, indent=2))
    else:
        print(f"Error: {response.text}")
except Exception as e:
    print(f"Exception: {e}")
    import traceback
    traceback.print_exc()
