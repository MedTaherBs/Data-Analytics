import sys
sys.path.insert(0, 'D:/9raya/DataAnalytics')
import pandas as pd
from src.processing.preprocess import load_raw, basic_clean, CATEGORICAL_COLUMNS

df = load_raw()
df = basic_clean(df)

print("="*60)
print("SEVERITY LEVEL ANALYSIS")
print("="*60)

for severity in [0, 1, 2, 3]:
    print(f"\n{'='*60}")
    print(f"SEVERITY LEVEL {severity}")
    print(f"{'='*60}")
    subset = df[df['severity_label'] == severity]
    print(f"Total samples: {len(subset)}")
    
    # Get one real example
    if len(subset) > 0:
        sample = subset.iloc[0]
        print(f"\nReal sample from data:")
        for col in CATEGORICAL_COLUMNS + ['num_units', 'crash_hour', 'crash_day_of_week', 'crash_month']:
            if col in sample.index:
                print(f"  {col}: {sample[col]}")
        
        # Show most common patterns
        print(f"\nMost common patterns for severity {severity}:")
        print(f"  Weather: {subset['weather_condition'].mode()[0] if len(subset['weather_condition'].mode()) > 0 else 'N/A'}")
        print(f"  Lighting: {subset['lighting_condition'].mode()[0] if len(subset['lighting_condition'].mode()) > 0 else 'N/A'}")
        print(f"  Crash Type: {subset['first_crash_type'].mode()[0] if len(subset['first_crash_type'].mode()) > 0 else 'N/A'}")
        print(f"  Crash Type Detail: {subset['crash_type'].mode()[0] if len(subset['crash_type'].mode()) > 0 else 'N/A'}")
