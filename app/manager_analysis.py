"""
manager_analysis.py
----------------------------------------
Extracts structured data for a manager and their team from Excel.
(No AI call, purely data-based.)
"""

import os
import re
import json
import pandas as pd
from pathlib import Path
from utils.config import SAVE_TO_FILE

# Same structure as extract.py
BASE = Path(__file__).resolve().parent.parent
DATA_PATH = BASE / "data" / "zenSkillSphere_Sample_Data.xlsx"


# ===========================================
# Load Excel Data (cached)
# ===========================================
_df_cache = None

def load_data() -> pd.DataFrame:
    """Load Excel into memory (cached)."""
    global _df_cache
    if _df_cache is not None:
        return _df_cache

    if not os.path.exists(DATA_PATH):
        raise FileNotFoundError(f"Excel file not found: {DATA_PATH}")

    df = pd.read_excel(DATA_PATH)
    df.columns = df.columns.str.strip()
    df["Emp Number"] = (
        df["Emp Number"]
        .astype(str)
        .str.replace(r"\.0$", "", regex=True)
        .str.strip()
        .str.replace(r"[^0-9]", "", regex=True)
    )
    df["Project Manager"] = df["Project Manager"].astype(str).str.strip()

    _df_cache = df
    return df

# ===========================================
# Save Output to File
# ===========================================
def save_response_to_file(manager_id: str, data: dict):
    """Save manager report JSON into /outputs/manager_reports/"""
    if not SAVE_TO_FILE:
        return

    folder = BASE / "outputs" / "manager_reports"
    folder.mkdir(parents=True, exist_ok=True)

    file_path = folder / f"{manager_id}_team.json"
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

    print(f"✅ Saved manager report: {file_path}")


# ===========================================
# Manager Summary Builder
# ===========================================
def build_manager_summary(manager_id: str, limit: int = 20):
    """
    Extracts all employees reporting to a given manager.
    The manager_id is matched with the 'Project Manager' column (ID-based).
    """

    df = load_data()
    manager_id_clean = re.sub(r"[^0-9]", "", str(manager_id)).strip()

    # Filter employees whose Project Manager ID matches
    employees_df = df[df["Project Manager"] == manager_id_clean]

    if employees_df.empty:
        raise ValueError(f"No employees found for Project Manager ID: {manager_id_clean}")

    # Extract relevant columns
    selected_cols = [
        "Emp Number",
        "Emp Name",
        "Performance Score",
        "CSAT Score",
        "Customer",
        "Performance Review Text (Manager)",
    ]
    employees_df = employees_df.head(limit)
    employees_data = employees_df[selected_cols].fillna("").to_dict(orient="records")

    result = {
        "ManagerID": manager_id_clean,
        "TotalEmployees": len(employees_data),
        "Team": employees_data,
    }
    if SAVE_TO_FILE:
        save_response_to_file(manager_id_clean, result)

    return result


# ===========================================
# CLI (for testing)
# ===========================================
if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Extract manager-level team data from Excel.")
    parser.add_argument("--id", "-i", required=True, help="Manager's Employee ID")
    args = parser.parse_args()

    out = build_manager_summary(args.id)
    print(json.dumps(out, indent=2, ensure_ascii=False))
