import pandas as pd
import json
import os

files = [
    r'd:\Projects\student-management\OBE_Evaluation Statement-ODD SEM- Feb 2022.xlsx',
    r'd:\Projects\student-management\Student_Performance_Sample 1.xlsx'
]

results = {}

for file_path in files:
    if not os.path.exists(file_path):
        continue
        
    base_name = os.path.basename(file_path)
    results[base_name] = {"sheets": []}
    
    try:
        xls = pd.ExcelFile(file_path)
        for sheet in xls.sheet_names:
            df = pd.read_excel(xls, sheet_name=sheet, header=None).head(30)
            sheet_info = {
                "name": sheet,
                "rows": df.where(pd.notnull(df), None).values.tolist()
            }
            results[base_name]["sheets"].append(sheet_info)
    except Exception as e:
        results[base_name]["error"] = str(e)

with open('multi_excel_analysis.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, indent=4, ensure_ascii=False)

print("Detailed multi-file analysis complete.")
