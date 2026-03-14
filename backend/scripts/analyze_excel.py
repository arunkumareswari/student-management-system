import pandas as pd
import json

file_path = r'd:\Projects\student-management\OBE_Evaluation Statement-ODD SEM- Feb 2022.xlsx'

try:
    # Read the Excel file
    # We'll first check the sheet names
    xls = pd.ExcelFile(file_path)
    sheet_names = xls.sheet_names
    
    results = {
        "sheets": []
    }
    
    for sheet in sheet_names:
        df = pd.read_excel(xls, sheet_name=sheet, header=None).head(20) # Read first 20 rows to understand header structure
        
        sheet_info = {
            "name": sheet,
            "rows": df.values.tolist()
        }
        results["sheets"].append(sheet_info)
    
    with open('excel_analysis.json', 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=4, ensure_ascii=False)
    
    print("Analysis complete. Check excel_analysis.json")

except Exception as e:
    print(f"Error: {e}")
